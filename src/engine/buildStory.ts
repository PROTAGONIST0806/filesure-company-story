import type { FinancialRow, ProcessedCompany } from '../types/company'
import type { NormalizedRecord, SourceRef } from '../types/filing'
import type { CompanyFact, EvidenceEntry } from '../types/presentation'
import { dateLabel, fyLabel, isRecord, money, percent, safeAmount, safeCount } from '../utils/display'

const usable = (record: NormalizedRecord) => !['duplicate', 'superseded', 'conflict', 'invalid'].includes(record.disposition)
const rawObject = (record: NormalizedRecord) => isRecord(record.raw) ? record.raw : {}
export function latestSelectedYear(company: ProcessedCompany): FinancialRow | undefined {
  for (let i = company.years.length - 1; i >= 0; i--) if (company.years[i].selected) return company.years[i]
  return undefined
}
function refs(rows: FinancialRow[]): SourceRef[] {
  return rows.flatMap(row => row.selected ? [row.selected] : [])
}
export function buildCompanyFacts(company: ProcessedCompany): CompanyFact[] {
  const incorporation = company.records.filter(r => r.form === 'incorporation' && usable(r))
  const inc = incorporation.length === 1 ? incorporation[0] : undefined
  const initialCapital = inc ? safeAmount(rawObject(inc).capital_inr) : null
  // Do not pick between incompatible annual returns for the same latest FY.
  const returns = company.records.filter(r => r.form === 'annual return' && r.financialYear !== null)
  let latestFY = -1
  for (const r of returns) latestFY = Math.max(latestFY, r.financialYear!.start)
  const latest = returns.filter(r => r.financialYear!.start === latestFY && r.disposition !== 'duplicate')
  const returnRecord = latest.length === 1 && usable(latest[0]) ? latest[0] : undefined
  const shareholders = returnRecord ? safeCount(rawObject(returnRecord).shareholders) : null
  return [
    { label: 'Incorporation filing', value: inc?.filed ? dateLabel(inc.filed) : 'Unavailable',
      context: incorporation.length > 1 ? 'Multiple incorporation records' : 'Recorded filing date', sources: inc ? [inc.source] : [] },
    { label: 'Initial capital', value: money(initialCapital), sources: inc ? [inc.source] : [] },
    { label: 'Reported shareholders', value: shareholders === null ? 'Unavailable' : shareholders.toLocaleString('en-IN'),
      context: returnRecord?.financialYear ? 'FY ' + fyLabel(returnRecord.financialYear.label) + ' · not current verified ownership' : 'No unambiguous latest return',
      sources: returnRecord ? [returnRecord.source] : [] },
  ]
}

export function buildStory(company: ProcessedCompany): EvidenceEntry[] {
  const story: EvidenceEntry[] = []
  const facts = buildCompanyFacts(company)
  const incorporation = facts[0]
  if (incorporation.value !== 'Unavailable') {
    const capital = facts[1]
    story.push({ text: 'The incorporation filing is dated ' + incorporation.value +
      (capital.value !== 'Unavailable' ? ', with initial capital of ' + capital.value : '') + '.', sources: incorporation.sources })
  }
  const financial = company.years.filter(y => y.selected && (y.revenue.value !== null || y.reportedProfit.value !== null))
  const first = financial[0], latest = latestSelectedYear(company)
  const resultPhrase = (row: FinancialRow) => {
    if (row.reportedProfit.value === null) return 'reported profit is unavailable'
    if (row.reportedProfit.value < 0) return 'a reported loss of ' + money(-row.reportedProfit.value)
    return 'reported profit of ' + money(row.reportedProfit.value)
  }
  if (first && latest && first !== latest) {
    const firstProfit = financial.find(row => row.year.start > first.year.start &&
      row.reportedProfit.value !== null && row.reportedProfit.value > 0 &&
      first.reportedProfit.value !== null && first.reportedProfit.value < 0)
    const laterLoss = firstProfit ? financial.find(row => row.year.start > firstProfit.year.start &&
      row.year.start < latest.year.start && row.reportedProfit.value !== null && row.reportedProfit.value < 0) : undefined
    const history = [first, ...(firstProfit && firstProfit !== latest ? [firstProfit] : []), ...(laterLoss ? [laterLoss] : [])]
    story.push({
      text: 'The earliest available figures (FY ' + fyLabel(first.year.label) + ') show ' +
        (first.revenue.value === null ? 'no usable revenue figure' : 'revenue of ' + money(first.revenue.value)) + (first.reportedProfit.value === null ? '; ' : ' and ') + resultPhrase(first) + '.' +
        (firstProfit && firstProfit !== latest ? ' FY ' + fyLabel(firstProfit.year.label) + ' shows a reported profit' +
          (laterLoss ? ', followed by a reported loss in FY ' + fyLabel(laterLoss.year.label) : '') + '.' : ''),
      sources: refs(history), warningIds: [...new Set(history.flatMap(row => [...row.revenue.warningIds, ...row.reportedProfit.warningIds]))],
    })
  }
  // One notable reported corporate milestone, without claiming causation.
  const allotments = company.records.filter(r => r.form === 'share allotment' && usable(r) && r.filed && safeAmount(rawObject(r).raised_inr) !== null)
  let major = allotments[0]
  for (const r of allotments) if (safeAmount(rawObject(r).raised_inr)! > safeAmount(rawObject(major).raised_inr)!) major = r
  if (major) story.push({ text: 'A share allotment filing dated ' + dateLabel(major.filed) + ' reports ' + money(safeAmount(rawObject(major).raised_inr)) + ' raised.', sources: [major.source] })
  if (latest) {
    const warnings = [...new Set([...latest.revenue.warningIds, ...latest.reportedProfit.warningIds, ...latest.profitMargin.warningIds])]
    story.push({
      text: 'The latest selected accounts (FY ' + fyLabel(latest.year.label) + ') show ' +
        (latest.revenue.value === null ? 'no usable revenue figure' : 'revenue of ' + money(latest.revenue.value)) + (latest.reportedProfit.value === null ? '; ' : ' and ') + resultPhrase(latest) +
        (latest.profitMargin.value !== null ? ', a ' + percent(latest.profitMargin.value) + ' reported profit margin' : '') + '.' +
        (warnings.length ? ' These figures have a related data-quality warning.' : ''),
      sources: refs([latest]), warningIds: warnings,
    })
  } else if (company.records.length) story.push({ text: 'No accounts filing can be selected from this dataset. Financial performance cannot be established from the available records.', sources: [] })
  // A single, actionable qualification. Keep gap and warning claims distinct from compliance.
  const gaps = company.years.filter(row => row.status !== 'reported')
  const suspected = company.issues.filter(issue => issue.classification === 'suspected')
  if (gaps.length || suspected.length) {
    const unit = suspected.find(issue => issue.code === 'suspected_unit_anomaly')
    const candidate = typeof unit?.details?.candidateYear === 'string' ? unit.details.candidateYear : null
    const loan = suspected.find(issue => issue.code === 'loan_chronology')
    const gapIssues = company.issues.filter(issue => ['missing_accounts','accounts_conflict','filing_id_conflict'].includes(issue.code))
    const priorities = [unit, loan, ...gapIssues.slice(0,2), ...suspected].filter((issue): issue is NonNullable<typeof issue> => !!issue)
    const chosen = [...new Map(priorities.map(issue => [issue.id, issue])).values()].slice(0, 4)
    const warningRefs = new Map<number, SourceRef>()
    for (const issue of chosen) for (const source of issue.sources.slice(0, 3)) warningRefs.set(source.index, source)
    const gapText = gaps.length === 1 ? 'FY ' + fyLabel(gaps[0].year.label) + ' has no selected accounts. ' :
      gaps.length > 1 ? gaps.length + ' reporting years have no selected accounts. ' : ''
    const anomalyText = candidate ? 'A possible unit anomaly in FY ' + fyLabel(candidate) + ' makes adjacent growth comparisons uncertain. ' :
      suspected.length ? 'Some reported figures or event relationships need verification. ' : ''
    story.push({ text: gapText + anomalyText + (loan && candidate ? 'Loan chronology also needs verification. ' : '') +
      (suspected.length ? 'No suspected anomaly has been corrected.' : 'Dataset coverage is not evidence of filing non-compliance.'),
      sources: [...warningRefs.values()], warningIds: chosen.map(issue => issue.id),
    })
  }
  return story
}
