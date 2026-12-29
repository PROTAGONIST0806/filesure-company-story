import type { EngineOptions, ProcessedCompany } from '../types/company'
import type { AddIssue, DataIssue, SourceRef } from '../types/filing'
import { validateRoot } from './validate'
import { normalizeRecord } from './normalize'
import { resolveAccounts, resolveDuplicates } from './resolveAccounts'
import { calculateMetrics } from './calculateMetrics'
import { detectFinancialAnomalies, detectRecordAnomalies } from './detectAnomalies'

export const DEFAULT_OPTIONS: Required<EngineOptions> = {
  revenueChangeFactor: 10,
  marginSimilarityPoints: 2,
}

/** Accepts parsed JSON. No React, browser, or network dependency. */
export function processDataset(raw: unknown, config: EngineOptions = {}): ProcessedCompany {
  const issues: DataIssue[] = []
  const add: AddIssue = issue => {
    const id = 'issue-' + (issues.length + 1)
    issues.push({ ...issue, id })
    return id
  }
  const options = { ...DEFAULT_OPTIONS, ...config }
  for (const key of ['revenueChangeFactor', 'marginSimilarityPoints'] as const) {
    const value = options[key]
    if (!Number.isFinite(value) || (key === 'revenueChangeFactor' ? value <= 1 : value < 0)) {
      options[key] = DEFAULT_OPTIONS[key]
      add({ code: 'invalid_option', classification: 'information', message: 'Invalid option: ' + key,
        handling: 'Use the documented default.', sources: [], years: [], details: { supplied: value, used: options[key] } })
    }
  }
  const root = validateRoot(raw, add)
  if (!root) return { status: 'error', company: null, note: null, raw, records: [], years: [], issues, options }
  const records = root.filings.map((record, index) => normalizeRecord(record, index, add))
  resolveDuplicates(records, add)
  const resolutions = resolveAccounts(records, add)
  const observedYears = new Map<number, SourceRef[]>()
  for (const record of records) {
    if (!record.financialYear) continue
    const start = record.financialYear.start
    const refs = observedYears.get(start) ?? []
    refs.push(record.source)
    observedYears.set(start, refs)
  }
  const years = calculateMetrics(resolutions, observedYears, add)
  // An invalid FY cannot be assigned to a gap; the issue already retains its raw evidence.
  detectRecordAnomalies(records, add)
  detectFinancialAnomalies(years, options, add)
  return { status: records.length ? 'ok' : 'empty', company: root.company, note: root.note,
    raw, records, years, issues, options }
}

/** Useful for file upload and CLI: invalid syntax returns an explicit fatal result. */
export function processJSON(text: string, config?: EngineOptions): ProcessedCompany {
  let raw: unknown
  try { raw = JSON.parse(text) }
  catch (error) {
    return {
      status: 'error', company: null, note: null, raw: text, records: [], years: [],
      options: { ...DEFAULT_OPTIONS },
      issues: [{ id: 'issue-1', code: 'invalid_json', classification: 'confirmed',
        message: error instanceof Error ? error.message : 'Invalid JSON syntax.',
        handling: 'Provide a valid JSON file.', sources: [], years: [] }],
    }
  }
  return processDataset(raw, config)
}
