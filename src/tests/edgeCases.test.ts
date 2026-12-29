import { describe, expect, it } from 'vitest'
import { processDataset, processJSON } from '../engine'
import { normalizeDate, normalizeFinancialYear, normalizeMoney } from '../engine/normalize'
import { accounts, dataset } from './fixtures'

describe('Generic input and normalization', () => {
  it('returns empty state without inventing figures', () => {
    expect(processDataset(dataset())).toMatchObject({ status: 'empty', years: [], records: [] })
  })
  it.each([null, [], {}, { filings: {} }, { filings: null }])('rejects invalid root %j', input => {
    expect(processDataset(input).status).toBe('error')
  })
  it('returns a readable syntax error', () => {
    expect(processJSON('{bad').issues[0].code).toBe('invalid_json')
  })
  it('preserves malformed records, missing ID and unknown forms', () => {
    const result = processDataset(dataset(null, 23, accounts('a','2020-21'), {form:'Accounts', financial_year:'2021-22'}, { id:'other', form:'Unknown', filed:'2024-01-01' }))
    expect(result.records).toHaveLength(5)
    expect(result.records[0].disposition).toBe('invalid')
    expect(result.records[2].disposition).toBe('selected')
    expect(result.years[1].status).toBe('unusable')
    expect(result.issues.some(issue => issue.code === 'unknown_form')).toBe(true)
  })
  it('allows missing company name without a fake company', () => {
    expect(processDataset({filings: []}).company).toBeNull()
  })
  it.each([
    ['2024-02-29', '2024-02-29'], ['29/02/2024', '2024-02-29'],
    ['2023-02-29', null], ['31/04/2024', null], ['2024-13-01', null],
    ['01/02/2024', '2024-02-01'], ['2024-1-1', null], ['2024-01-01T00:00:00Z', null],
  ])('strict date normalization: %s', (input, expected) => {
    expect(normalizeDate(input)).toBe(expected)
  })
  it.each([
    ['2023-2024', '2023-24'], ['2023–24', '2023-24'], ['1999-00', '1999-00'],
    ['2023-25', null], ['2023', null], ['2023-2025', null], [null, null],
  ])('strict FY normalization: %s', (input, expected) => {
    expect(normalizeFinancialYear(input)?.label ?? null).toBe(expected)
  })
  it('does not infer FY from a filing date', () => {
    const result = processDataset(dataset(accounts('a','invalid')))
    expect(result.years).toHaveLength(0)
    expect(result.issues.some(i => i.code === 'invalid_financial_year')).toBe(true)
  })
  it('preserves a valid amount despite an invalid filing date', () => {
    const result = processDataset(dataset(accounts('a','2020-21',{filed:'bad'})))
    expect(result.years[0].revenue.value).toBe(10_000_000)
    expect(result.records[0].filed).toBeNull()
  })
  it('normalizes numbers without coercing strings, booleans or unsafe totals', () => {
    expect(normalizeMoney(12, 'crores')).toBe(120_000_000)
    expect(normalizeMoney(1124.6, 'lakhs')).toBe(112_460_000)
    expect(normalizeMoney(8.91, 'lakhs')).toBe(891_000)
    expect(normalizeMoney(1.23456789, 'lakhs')).toBe(123456.789)
    expect(normalizeMoney(0, 'lakhs')).toBe(0)
    expect(normalizeMoney('0', 'lakhs')).toBeNull()
    expect(normalizeMoney(false, 'lakhs')).toBeNull()
    expect(normalizeMoney(Number.MAX_SAFE_INTEGER, 'crores')).toBeNull()
  })
  it('handles unsupported units and invalid amounts, preserving unrelated valid values', () => {
    const result = processDataset(dataset(
      accounts('a','2020-21',{unit:'dollars'}),
      accounts('b','2021-22',{revenue:null,profit:0}),
      accounts('c','2022-23',{revenue:'100',profit:5}),
    ))
    expect(result.years.map(y => y.revenue.value)).toEqual([null,null,null])
    expect(result.years.map(y => y.reportedProfit.value)).toEqual([null,0,500_000])
    expect(result.issues.map(i => i.code)).toEqual(expect.arrayContaining(['unsupported_unit','missing_amount','invalid_amount']))
  })
  it('handles a fully frozen input without mutating it', () => {
    const rec = Object.freeze(accounts('a','2020-21'))
    const input = Object.freeze({ company:'Frozen', filings:Object.freeze([rec]) })
    expect(processDataset(input).years[0].revenue.value).toBe(10_000_000)
    expect(rec.unit).toBe('lakhs')
  })
})

describe('Resolution and gap rules', () => {
  it('deduplicates normalized dates, FY labels, and equivalent units independent of key order', () => {
    const result = processDataset(dataset(
      accounts('a','2020-21',{filed:'01/10/2024'}),
      {profit:1_000_000,revenue:10_000_000,unit:'rupees',financial_year:'2020-2021',filed:'2024-10-01',form:'Accounts',id:'a'},
    ))
    expect(result.records.map(r=>r.disposition)).toEqual(['selected','duplicate'])
  })
  it('does not merge same-ID records with differing amounts', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('a','2020-21',{revenue:101})))
    expect(result.years[0].status).toBe('conflict')
    expect(result.years[0].revenue.value).toBeNull()
    expect(result.issues.some(i=>i.code==='filing_id_conflict')).toBe(true)
  })
  it('blocks same-ID conflicts across FYs', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('a','2021-22')))
    expect(result.years.map(y=>y.status)).toEqual(['conflict','conflict'])
  })
  it('does not choose a later filing without explicit revision evidence', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2020-21',{filed:'2024-11-01'})))
    expect(result.years[0].status).toBe('conflict')
  })
  it('selects explicit later revision regardless of input order', () => {
    const result = processDataset(dataset(accounts('replacement','2020-21',{filed:'2024-11-01', note:'Revised', revenue:90}),accounts('original','2020-21')))
    expect(result.years[0].selected?.id).toBe('replacement')
    expect(result.years[0].revenue.value).toBe(9_000_000)
  })
  it.each([
    {filed:'2024-09-01', note:'Revised'},
    {filed:'2024-10-01', note:'Revised'},
    {filed:'bad', note:'Revised'},
    {filed:'2024-11-01', note:'Not revised'},
  ])('conflicts when revision is not demonstrably valid/later %j', fields => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2020-21',fields)))
    expect(result.years[0].status).toBe('conflict')
  })
  it('does not guess between multiple revisions', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2020-21',{filed:'2024-11-01',note:'Revised'}),accounts('c','2020-21',{filed:'2024-12-01',note:'Revised'})))
    expect(result.years[0].status).toBe('conflict')
  })
  it('does not fall back to superseded amounts when a revised amount is missing', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2020-21',{filed:'2024-11-01',note:'Revised',revenue:null})))
    expect(result.years[0].selected?.id).toBe('b')
    expect(result.years[0].revenue.value).toBeNull()
  })
  it('detects observed gap without inferring years from dates', () => {
    const result = processDataset(dataset(accounts('a','2022-23'),accounts('b','2020-21')))
    expect(result.years.map(y=>y.year.label)).toEqual(['2020-21','2021-22','2022-23'])
    expect(result.years[1].status).toBe('missing')
    expect(result.years[2].revenueGrowth.value).toBeNull()
    expect(result.issues.find(i=>i.code==='missing_accounts')?.sources.map(s=>s.id)).toEqual(['b','a'])
  })
  it('uses annual-return FY as observed coverage but never as financial accounts', () => {
    const result = processDataset(dataset({id:'return',form:'Annual return', filed:'2024-01-01',financial_year:'2022-23',shareholders:3}))
    expect(result.years[0].status).toBe('missing')
  })
})

describe('Calculations and heuristics', () => {
  it('preserves genuine zero, distinguishes absent and handles zero denominators', () => {
    const result = processDataset(dataset(accounts('a','2020-21',{revenue:0,profit:0}),accounts('b','2021-22',{revenue:10,profit:2}),accounts('c','2022-23',{revenue:0,profit:0})))
    expect(result.years[0].revenue.value).toBe(0)
    expect(result.years[0].profitMargin.value).toBeNull()
    expect(result.years[1].revenueGrowth.value).toBeNull()
    expect(result.years[1].reportedProfitGrowth.value).toBeNull()
    expect(result.years[2].revenueGrowth.value).toBe(-100)
    expect(result.years[2].reportedProfitGrowth.value).toBe(-100)
  })
  it('describes narrowed loss and loss-to-profit transitions', () => {
    const result = processDataset(dataset(accounts('a','2020-21',{profit:-5}),accounts('b','2021-22',{profit:-2}),accounts('c','2022-23',{profit:1})))
    expect(result.years[1].reportedProfitGrowth.reason).toBe('Reported loss narrowed.')
    expect(result.years[2].reportedProfitGrowth.reason).toBe('Turned profitable.')
    expect(result.years[1].reportedProfitGrowth.value).toBeNull()
  })
  it('retains negative revenue but withholds ratios', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2021-22',{revenue:-10})))
    expect(result.years[1].revenue.value).toBe(-1_000_000)
    expect(result.years[1].revenueGrowth.value).toBeNull()
    expect(result.years[1].profitMargin.value).toBeNull()
  })
  it('configures warning threshold without changing values', () => {
    const input = dataset(accounts('a','2020-21',{revenue:100}),accounts('b','2021-22',{revenue:1_000}))
    const defaultResult = processDataset(input)
    const customResult = processDataset(input,{revenueChangeFactor:11})
    expect(defaultResult.years[1].revenueGrowth.value).toBe(900)
    expect(defaultResult.issues.some(i=>i.code==='extreme_revenue_change')).toBe(true)
    expect(customResult.issues.some(i=>i.code==='extreme_revenue_change')).toBe(false)
    expect(customResult.years[1].revenueGrowth.value).toBe(900)
  })
  it('does not infer unit anomaly merely from a tenfold jump', () => {
    const result = processDataset(dataset(accounts('a','2020-21'),accounts('b','2021-22',{revenue:1_000})))
    expect(result.issues.some(i=>i.code==='suspected_unit_anomaly')).toBe(false)
  })
  it('uses documented defaults for invalid configuration', () => {
    const result = processDataset(dataset(),{revenueChangeFactor:1,marginSimilarityPoints:-1})
    expect(result.options).toEqual({revenueChangeFactor:10,marginSimilarityPoints:2})
    expect(result.issues.filter(i=>i.code==='invalid_option')).toHaveLength(2)
  })
  it('does not link different lender/amount or assume any debt balance', () => {
    const loan = (id:string, form:string, filed:string, lender:string, amount_inr:number) => ({id,form,filed,lender,amount_inr,financial_year:null})
    const result = processDataset(dataset(loan('a','Loan repaid','2020-01-01','Bank A',100),loan('b','Loan registered','2021-01-01','Bank B',100),loan('c','Loan registered','2021-01-01','Bank A',101)))
    expect(result.issues.some(i=>i.code==='loan_chronology')).toBe(false)
    expect(result.years).toHaveLength(0)
  })
})
