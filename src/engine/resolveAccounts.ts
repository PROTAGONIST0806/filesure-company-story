import type { AddIssue, NormalizedRecord, SourceRef } from '../types/filing'
import type { YearStatus } from '../types/company'

/** Sort keys recursively for comparison only; raw input is untouched. */
function stableJSON(value: unknown): string {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      return Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
    }
    return item
  })
}

function fingerprint(record: NormalizedRecord): string {
  const normalized = { ...(record.raw as Record<string, unknown>) }
  if (record.source.id) normalized.id = record.source.id
  if (record.form) normalized.form = record.form
  if (record.filed) normalized.filed = record.filed
  if (record.financialYear) normalized.financial_year = record.financialYear.label
  // Compare equivalent monetary amounts only when normalization succeeded.
  if (record.form === 'accounts' && record.unit) {
    normalized.unit = record.unit
    if ((normalized.revenue == null || record.revenueINR !== null) &&
        (normalized.profit == null || record.reportedProfitINR !== null)) {
      normalized.unit = 'rupees'
      if (record.revenueINR !== null) normalized.revenue = record.revenueINR
      if (record.reportedProfitINR !== null) normalized.profit = record.reportedProfitINR
    }
  }
  return stableJSON(normalized)
}

/** Mutates only newly created derived records, never record.raw or the input JSON. */
export function resolveDuplicates(records: NormalizedRecord[], add: AddIssue) {
  const byId = new Map<string, NormalizedRecord[]>()
  for (const record of records) {
    if (!record.source.id) continue
    const group = byId.get(record.source.id) ?? []
    group.push(record)
    byId.set(record.source.id, group)
  }
  for (const group of byId.values()) {
    if (group.length < 2) continue
    const same = new Map<string, NormalizedRecord[]>()
    for (const record of group) {
      const key = fingerprint(record)
      const equivalents = same.get(key) ?? []
      equivalents.push(record)
      same.set(key, equivalents)
    }
    for (const equivalents of same.values()) {
      if (equivalents.length < 2) continue
      const first = equivalents[0]
      for (const duplicate of equivalents.slice(1)) {
        duplicate.disposition = 'duplicate'
        duplicate.decision = 'Equivalent normalized content and same filing ID; counted once.'
        duplicate.related = [first.source]
      }
      add({ code: 'duplicate_filing', classification: 'confirmed',
        message: 'Equivalent copies share a filing ID: ' + first.source.id,
        handling: 'Keep all raw copies; use one representative.',
        sources: equivalents.map(r => r.source),
        years: first.financialYear ? [first.financialYear.label] : [] })
    }
    if (same.size > 1) {
      const sources = group.map(r => r.source)
      // Conflicting identities block all affected account years, including duplicate copies.
      for (const record of group) {
        record.disposition = 'conflict'
        record.decision = 'The same ID has incompatible source content.'
        // The issue contains the complete group; avoid quadratic copies.
        record.related = [group[0].source === record.source ? group[1].source : group[0].source]
      }
      add({ code: 'filing_id_conflict', classification: 'confirmed',
        message: 'Conflicting records share filing ID ' + group[0].source.id,
        handling: 'Do not select an affected account until the identity conflict is resolved.',
        sources, years: [...new Set(group.flatMap(r => r.financialYear ? [r.financialYear.label] : []))] })
    }
  }
}

export interface AccountResolution {
  status: YearStatus
  selected: NormalizedRecord | null
  candidates: SourceRef[]
  decision: string
}

export function resolveAccounts(records: NormalizedRecord[], add: AddIssue): Map<number, AccountResolution> {
  const groups = new Map<number, NormalizedRecord[]>()
  for (const record of records) {
    if (record.form !== 'accounts' || !record.financialYear) continue
    const start = record.financialYear.start
    const group = groups.get(start) ?? []
    group.push(record)
    groups.set(start, group)
  }
  const result = new Map<number, AccountResolution>()
  for (const [start, group] of groups) {
    const candidates = group.map(r => r.source)
    const year = group[0].financialYear!.label
    const active = group.filter(r => r.disposition !== 'duplicate')
    const eligible = active.filter(r => r.disposition === 'available')
    const conflict = (decision: string) => {
      for (const record of eligible) {
        record.disposition = 'conflict'
        record.decision = decision
      }
      add({ code: 'accounts_conflict', classification: 'confirmed', message: year + ': ' + decision,
        handling: 'Withhold the account metrics until the competing records are resolved.',
        sources: candidates, years: [year] })
      result.set(start, { status: 'conflict', selected: null, candidates, decision })
    }
    const select = (selected: NormalizedRecord, decision: string) => {
      selected.disposition = 'selected'
      selected.decision = decision
      result.set(start, { status: 'reported', selected, candidates, decision })
    }
    if (active.some(r => r.disposition === 'conflict')) {
      conflict('A filing ID conflict affects this year.')
    } else if (eligible.length === 0) {
      result.set(start, { status: 'unusable', selected: null, candidates, decision: 'Accounts present but no usable filing identity.' })
    } else if (active.length !== eligible.length) {
      conflict('An invalid competing account prevents an unambiguous selection.')
    } else if (eligible.length === 1) {
      select(eligible[0], 'Only distinct eligible accounts filing for this reporting year.')
    } else {
      const revisions = eligible.filter(r => r.revised)
      const revised = revisions[0]
      if (revisions.length === 1 && revised.filed &&
          eligible.every(r => r === revised || (r.filed !== null && r.filed < revised.filed!))) {
        const superseded = eligible.filter(r => r !== revised)
        for (const record of superseded) {
          record.disposition = 'superseded'
          record.decision = 'Superseded by explicitly revised, later accounts.'
          record.related = [revised.source]
        }
        revised.related = superseded.map(r => r.source)
        select(revised, 'Explicitly revised filing is later than all other distinct accounts.')
        add({ code: 'accounts_revision', classification: 'confirmed', message: year + ': explicit later revision selected.',
          handling: 'Use the revised filing only; keep all earlier records.', sources: candidates, years: [year],
          details: { selected: revised.source, superseded: superseded.map(r => r.source) } })
      } else conflict('Competing accounts have no unique, demonstrably later explicit revision.')
    }
  }
  return result
}
