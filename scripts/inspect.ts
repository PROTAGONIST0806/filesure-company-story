import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { processJSON } from '../src/engine'
import { formatPercent } from '../src/utils/formatters'

const source = process.argv[2] ?? 'public/data/filings.json'
const input = readFileSync(source, 'utf8')
const result = processJSON(input)
const lakhs = (value: number | null) => value === null ? '—' : (value / 100_000).toFixed(2)
console.log(result.company ?? 'Company name unavailable', '|', result.status)
console.log('Source records:', result.records.length)
console.table(result.years.map(row => ({
  FY: row.year.label, status: row.status, filing: row.selected?.id ?? '—',
  'Revenue (₹ L)': lakhs(row.revenue.value), 'Reported profit (₹ L)': lakhs(row.reportedProfit.value),
  'Revenue YoY': formatPercent(row.revenueGrowth.value),
  'Profit YoY': row.reportedProfitGrowth.value === null ? row.reportedProfitGrowth.reason : formatPercent(row.reportedProfitGrowth.value),
  'Profit margin': formatPercent(row.profitMargin.value),
})))
console.log('Issues:')
for (const issue of result.issues) {
  console.log('[' + issue.classification + '] ' + issue.code + ': ' + issue.message,
    issue.sources.map(s => (s.id ?? 'unknown') + '@' + s.index).join(', '))
}
mkdirSync('reports', { recursive: true })
writeFileSync('reports/processed-results.json', JSON.stringify(result, null, 2) + '\n')
console.log('Full calculations, raw records and decisions written to reports/processed-results.json')
if (result.status === 'error') process.exitCode = 1
