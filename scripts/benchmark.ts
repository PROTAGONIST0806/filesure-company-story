import { performance } from 'node:perf_hooks'
import { processDataset } from '../src/engine'

for (const size of [1_000, 10_000, 50_000]) {
  // One valid annual return per record, with 10 distinct years and 10 accounts.
  const filings: unknown[] = Array.from({ length: size - 10 }, (_, i) => ({
    id: 'return-' + i, form: 'Annual return', filed: '2024-10-01', financial_year: '2023-24', shareholders: 2,
  }))
  for (let i = 0; i < 10; i++) filings.push({
    id: 'account-' + i, form: 'Accounts', filed: '2024-10-01',
    financial_year: (2014+i) + '-' + (2015+i), unit: 'lakhs', revenue: 100+i, profit: 10+i,
  })
  const start = performance.now()
  const result = processDataset({ company: 'Synthetic benchmark', filings })
  const elapsed = performance.now() - start
  console.log(JSON.stringify({ records: size, milliseconds: Number(elapsed.toFixed(1)),
    processed: result.records.length, years: result.years.length, issues: result.issues.length }))
}
