import type { ProcessedCompany } from '../types/company'
import type { NormalizedRecord } from '../types/filing'
import type { TimelineEvent, TimelineYear } from '../types/presentation'
import { formLabel, fyLabel, isRecord, money, safeAmount, safeCount, safeText } from '../utils/display'

function eventFor(record: NormalizedRecord, warnings: string[]): TimelineEvent {
  const raw = isRecord(record.raw) ? record.raw : {}
  const fy = record.financialYear ? 'FY ' + fyLabel(record.financialYear.label) : 'Reporting year unavailable'
  const base = { key: record.source.index, date: record.filed!, sources: [record.source, ...record.related], warningIds: warnings }
  const event = (title: string, description: string, category: TimelineEvent['category']): TimelineEvent =>
    ({ ...base, title, description, category })
  if (record.disposition === 'conflict' || record.disposition === 'invalid')
    return event(formLabel(record.form) + ' · requires review', 'A filing is present, but its identity or account selection is unresolved. See the source record.', 'other')
  switch (record.form) {
    case 'incorporation': {
      const capital = safeAmount(raw.capital_inr)
      const directors = Array.isArray(raw.directors) ? raw.directors.map(safeText).filter((v): v is string => v !== null) : []
      return event('Company incorporation', (capital === null ? 'Initial capital unavailable.' : 'Initial capital: ' + money(capital) + '.') +
        (directors.length ? ' Listed directors: ' + directors.join(', ') + '.' : ''), 'ownership')
    }
    case 'accounts':
      return event(record.revised ? 'Revised accounts filed' : 'Annual accounts filed',
        fy + ' · Revenue: ' + money(record.revenueINR) + ' · Reported profit: ' + money(record.reportedProfitINR) +
        (record.revised && record.related.length ? '. Earlier accounts superseded.' : '') + '.', 'finance')
    case 'annual return': {
      const shareholders = safeCount(raw.shareholders)
      return event('Annual return filed', fy + ' · ' + (shareholders === null ? 'Shareholder count unavailable.' :
        shareholders.toLocaleString('en-IN') + ' reported shareholder' + (shareholders === 1 ? '.' : 's.')), 'ownership')
    }
    case 'share allotment': {
      const shares = safeCount(raw.shares), amount = safeAmount(raw.raised_inr)
      return event('Share allotment', (shares === null ? 'Share count unavailable' : shares.toLocaleString('en-IN') + ' shares allotted') +
        ' · Amount raised: ' + money(amount) + '.', 'capital')
    }
    case 'loan registered':
    case 'loan repaid':
      return event(record.form === 'loan registered' ? 'Loan registration reported' : 'Loan repayment reported',
        (safeText(raw.lender) ?? 'Lender unavailable') + ' · Reported amount: ' + money(safeAmount(raw.amount_inr)) +
        '. Filing record only; no outstanding balance inferred.', 'capital')
    case 'director joined':
    case 'director left':
      return event(record.form === 'director joined' ? 'Director appointment reported' : 'Director departure reported',
        safeText(raw.name) ?? 'Director name unavailable.', 'leadership')
    default:
      return event(formLabel(record.form), 'Additional filing. Open the original record for its reported details.', 'other')
  }
}
export function buildTimeline(company: ProcessedCompany): { years: TimelineYear[]; undated: number; excluded: number } {
  const bySource = new Map<number, string[]>()
  for (const issue of company.issues) {
    if (issue.classification !== 'suspected') continue
    // Only a loan or negative source observation is attached directly to a filing event.
    // Growth anomalies involve multiple FYs and remain in the financial and quality views.
    if (!['loan_chronology', 'negative_revenue'].includes(issue.code)) continue
    for (const ref of issue.sources) {
      const list = bySource.get(ref.index) ?? []
      list.push(issue.id); bySource.set(ref.index, list)
    }
  }
  const selectedWarnings = new Map<number, string[]>()
  for (const row of company.years) if (row.selected)
    selectedWarnings.set(row.selected.index, [...new Set([...row.revenue.warningIds, ...row.reportedProfit.warningIds])])
  const events: TimelineEvent[] = []
  let undated = 0, excluded = 0
  for (const record of company.records) {
    if (record.disposition === 'duplicate' || record.disposition === 'superseded') { excluded++; continue }
    if (!record.filed) { undated++; continue }
    events.push(eventFor(record, [...new Set([...(bySource.get(record.source.index) ?? []), ...(selectedWarnings.get(record.source.index) ?? [])])]))
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || a.key - b.key)
  const groups = new Map<string, TimelineEvent[]>()
  for (const event of events) {
    const year = event.date.slice(0, 4)
    const group = groups.get(year) ?? []; group.push(event); groups.set(year, group)
  }
  return { years: [...groups].map(([year, events]) => ({ year, events })), undated, excluded }
}
