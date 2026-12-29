import type { AddIssue, SourceRef } from '../types/filing'
import type { FinancialRow, Metric, MetricStatus } from '../types/company'
import type { AccountResolution } from './resolveAccounts'
import { UNIT_MULTIPLIERS, yearFromStart } from './normalize'

function metric(value: number | null, formula: string, inputs: Metric['inputs'],
  sources: SourceRef[], reason: string | null = null, status?: MetricStatus): Metric {
  // Never emit NaN or Infinity, even for extreme but finite input values.
  const valid = value !== null && Number.isFinite(value)
  return {
    value: valid ? value : null,
    status: status ?? (valid ? 'available' : 'unavailable'),
    reason: valid ? null : reason ?? 'Calculation is not available or exceeds numerical range.',
    formula, inputs, sources, warningIds: [],
  }
}

const growthFormula = '(current - previous) / previous × 100'
const marginFormula = 'reportedProfit / revenue × 100'

function growth(current: Metric, previous: Metric | undefined, isProfit: boolean): Metric {
  const a = current.value, b = previous?.value ?? null
  const inputs = { current: a, previous: b }
  const sources = [...(previous?.sources ?? []), ...current.sources]
  if (a === null || b === null) return metric(null, growthFormula, inputs, sources,
    'Current or immediately preceding financial year amount unavailable.')
  if (isProfit) {
    if (b <= 0 || a < 0) {
      const reason = b < 0 && a > 0 ? 'Turned profitable.'
        : b > 0 && a < 0 ? 'Turned loss-making.'
        : b === 0 ? (a > 0 ? 'Moved from break-even to profit.' : a < 0 ? 'Moved from break-even to loss.' : 'Remained at break-even.')
        : b < 0 && a === 0 ? 'Moved from loss to break-even.'
        : b < 0 ? (a > b ? 'Reported loss narrowed.' : a < b ? 'Reported loss widened.' : 'Reported loss unchanged.')
        : 'Percentage not displayed for a profit/loss transition.'
      return metric(null, growthFormula, inputs, sources, b === 0 ? reason + ' Previous amount is zero; percentage is undefined.' : reason, 'transition')
    }
  } else if (a < 0 || b < 0) {
    return metric(null, growthFormula, inputs, sources, 'Negative reported revenue; growth withheld.')
  }
  if (b === 0) return metric(null, growthFormula, inputs, sources, 'Previous amount is zero; percentage is undefined.')
  return metric((a - b) / b * 100, growthFormula, inputs, sources)
}

/** Report all FYs within the observed range; never infer years from incorporation or calendar dates. */
export function calculateMetrics(
  resolutions: Map<number, AccountResolution>,
  observedYears: Map<number, SourceRef[]>,
  add: AddIssue,
): FinancialRow[] {
  if (!observedYears.size) return []
  const sorted = [...observedYears.keys()].sort((a, b) => a - b)
  const rows: FinancialRow[] = []
  let nextObserved = 0
  for (let start = sorted[0]; start <= sorted[sorted.length - 1]; start++) {
    while (nextObserved < sorted.length - 1 && sorted[nextObserved] < start) nextObserved++
    const year = yearFromStart(start)
    const resolution = resolutions.get(start)
    const selected = resolution?.selected ?? null
    const sources = selected ? [selected.source] : resolution?.candidates ?? []
    const status = resolution?.status ?? 'missing'
    const decision = resolution?.decision ?? 'No identifiable accounts filing for this financial year in the dataset.'
    const amount = (name: 'revenue' | 'profit', value: number | null): Metric => {
      const raw = selected?.raw as Record<string, unknown> | undefined
      return metric(value, 'raw amount × unit multiplier', {
        rawAmount: typeof raw?.[name] === 'number' ? raw[name] as number : null,
        unitMultiplier: selected?.unit ? UNIT_MULTIPLIERS[selected.unit] : null,
      }, sources, value === null ? selected ? 'Reported amount missing, invalid or unsupported.' : decision : null)
    }
    const revenue = amount('revenue', selected?.revenueINR ?? null)
    const reportedProfit = amount('profit', selected?.reportedProfitINR ?? null)
    const r = revenue.value, p = reportedProfit.value
    const margin = metric(r !== null && p !== null && r > 0 ? p / r * 100 : null,
      marginFormula, { revenue: r, reportedProfit: p }, sources,
      r === 0 ? 'Revenue is zero; margin is undefined.' : r !== null && r < 0 ?
        'Negative reported revenue; margin withheld.' : 'Revenue or reported profit unavailable.')
    const previous = rows.at(-1)
    rows.push({
      year, status, selected: selected?.source ?? null,
      candidates: resolution?.candidates ?? [], decision,
      revenue, reportedProfit, profitMargin: margin,
      revenueGrowth: growth(revenue, previous?.revenue, false),
      reportedProfitGrowth: growth(reportedProfit, previous?.reportedProfit, true),
    })
    if (status === 'missing') {
      add({ code: 'missing_accounts', classification: 'confirmed', message: year.label + ': accounts unavailable in the supplied dataset.',
        handling: 'Show a gap; do not treat it as zero or evidence of non-compliance.',
        sources: observedYears.get(start)?.slice(0, 1) ??
          [observedYears.get(sorted[nextObserved - 1])?.[0], observedYears.get(sorted[nextObserved])?.[0]]
            .filter((ref): ref is SourceRef => ref !== undefined),
        years: [year.label], details: { observedFirstYear: sorted[0], observedLastYear: sorted[sorted.length - 1] } })
    }
  }
  return rows
}
