import type { AddIssue, NormalizedRecord } from '../types/filing'
import type { EngineOptions, FinancialRow, Metric } from '../types/company'

function flag(metric: Metric, id: string) {
  if (!metric.warningIds.includes(id)) metric.warningIds.push(id)
}

function ratio(current: number | null, previous: number | null): number | null {
  return current !== null && previous !== null && current > 0 && previous > 0
    ? current / previous : null
}

export function detectFinancialAnomalies(rows: FinancialRow[], options: Required<EngineOptions>, add: AddIssue) {
  const threshold = options.revenueChangeFactor
  const extreme = (value: number | null) => value !== null && (value >= threshold || value <= 1 / threshold)
  for (let i = 1; i < rows.length; i++) {
    const previous = rows[i - 1], current = rows[i]
    const change = ratio(current.revenue.value, previous.revenue.value)
    if (extreme(change)) {
      const id = add({ code: 'extreme_revenue_change', classification: 'suspected',
        message: previous.year.label + ' → ' + current.year.label + ': extreme reported revenue change.',
        handling: 'Keep the figures and flag the comparison for verification.',
        sources: current.revenueGrowth.sources, years: [previous.year.label, current.year.label],
        details: { ratio: Number.isFinite(change) ? change : null, threshold, previousINR: previous.revenue.value, currentINR: current.revenue.value } })
      flag(current.revenueGrowth, id)
    }
  }
  for (let i = 1; i < rows.length - 1; i++) {
    const previous = rows[i - 1], current = rows[i], next = rows[i + 1]
    const left = ratio(current.revenue.value, previous.revenue.value)
    const right = ratio(next.revenue.value, current.revenue.value)
    const margins = [previous.profitMargin.value, current.profitMargin.value, next.profitMargin.value]
    if (left === null || right === null || !extreme(left) || !extreme(right) ||
        (left > 1) === (right > 1) || margins.some(m => m === null)) continue
    const numericMargins = margins as number[]
    if (Math.max(...numericMargins) - Math.min(...numericMargins) > options.marginSimilarityPoints) continue
    const id = add({ code: 'suspected_unit_anomaly', classification: 'suspected',
      message: current.year.label + ': extreme change and reversal with similar reported profit margins.',
      handling: 'Possible unit/scale inconsistency, not proof. Preserve the reported amounts and flag affected calculations.',
      sources: [...previous.revenue.sources, ...current.revenue.sources, ...next.revenue.sources],
      years: [previous.year.label, current.year.label, next.year.label],
      details: { candidateYear: current.year.label, leftRatio: left, rightRatio: right, margins,
        threshold, marginSimilarityPoints: options.marginSimilarityPoints } })
    for (const metric of [current.revenue, current.reportedProfit, current.profitMargin,
      current.revenueGrowth, current.reportedProfitGrowth, next.revenueGrowth, next.reportedProfitGrowth]) flag(metric, id)
  }
}

export function detectRecordAnomalies(records: NormalizedRecord[], add: AddIssue) {
  // Evidence of nonchronological input order; this is not a claim about event effective dates.
  let maxDated: NormalizedRecord | undefined
  const inversions: NormalizedRecord[] = []
  const units = new Set<string>()
  const accounts: NormalizedRecord[] = []
  const loans = new Map<string, { registrations: NormalizedRecord[], repayments: NormalizedRecord[] }>()
  for (const record of records) {
    if (record.filed) {
      if (maxDated && record.filed < maxDated.filed!) {
        if (!inversions.length) inversions.push(maxDated)
        inversions.push(record)
      } else maxDated = record
    }
    if (record.form === 'accounts' && record.unit) {
      units.add(record.unit); accounts.push(record)
    }
    if (!record.filed || record.disposition === 'duplicate' || record.disposition === 'conflict' ||
        record.disposition === 'invalid' || !['loan registered', 'loan repaid'].includes(record.form ?? '')) continue
    const raw = record.raw as Record<string, unknown>
    if (typeof raw.lender !== 'string' || !raw.lender.trim() || typeof raw.amount_inr !== 'number' ||
        !Number.isFinite(raw.amount_inr) || raw.amount_inr <= 0 || raw.amount_inr > Number.MAX_SAFE_INTEGER) continue
    const key = JSON.stringify([raw.lender.trim().toLowerCase(), raw.amount_inr])
    const group = loans.get(key) ?? { registrations: [], repayments: [] }
    ;(record.form === 'loan registered' ? group.registrations : group.repayments).push(record)
    loans.set(key, group)
  }
  if (inversions.length) add({
    code: 'unsorted_filings', classification: 'confirmed', message: 'Filing dates are not in chronological input order.',
    handling: 'Sort a derived timeline by filing date, not by source order.',
    sources: inversions.map(r => r.source), years: [],
  })
  if (units.size > 1) add({
    code: 'mixed_units', classification: 'information', message: 'Accounts use multiple supported monetary units.',
    handling: 'Normalize to INR before calculation; preserve original amounts and units.',
    sources: accounts.map(r => r.source), years: [...new Set(accounts.flatMap(r => r.financialYear ? [r.financialYear.label] : []))],
    details: { units: [...units] },
  })
  for (const group of loans.values()) {
    if (!group.registrations.length || !group.repayments.length) continue
    const latestRegistration = group.registrations.reduce((a, b) => a.filed! >= b.filed! ? a : b)
    const early = group.repayments.filter(r => r.filed! < latestRegistration.filed!)
    if (early.length) add({
      code: 'loan_chronology', classification: 'suspected',
      message: 'A repayment filing predates a registration filing with matching lender and amount.',
      handling: 'Loan identity is unverified; preserve both events and do not infer outstanding debt.',
      sources: [...early.map(r => r.source), ...group.registrations.map(r => r.source)], years: [],
    })
  }
}
