import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { processDataset, processJSON } from '../engine'

const originalText = readFileSync(new URL('../../public/data/filings.json', import.meta.url), 'utf8')
const raw = JSON.parse(originalText)
const result = processDataset(raw)
const getYear = (year: string) => result.years.find(row => row.year.label === year)!

describe('FileSure source regression', () => {
  it('preserves all 19 source records and their original indexes', () => {
    expect(result.status).toBe('ok')
    expect(result.records).toHaveLength(19)
    expect(result.records.map(r => r.raw)).toEqual(raw.filings)
    expect(result.records.map(r => r.source.index)).toEqual(raw.filings.map((_: unknown, i: number) => i))
    expect(JSON.stringify(raw)).toBe(JSON.stringify(JSON.parse(originalText)))
  })
  it('accepts the original JSON text', () => {
    expect(processJSON(originalText)).toEqual(result)
  })
  it('deduplicates equivalent date representations', () => {
    expect(result.records.filter(r => r.source.id === 'S1081').map(r => r.disposition)).toEqual(['selected', 'duplicate'])
    expect(getYear('2018-19').revenue.value).toBe(21_470_000)
    expect(getYear('2018-19').candidates).toEqual([{ id: 'S1081', index: 6 }, { id: 'S1081', index: 7 }])
  })
  it('uses only the explicit later revision', () => {
    expect(getYear('2021-22').selected?.id).toBe('S1171')
    expect(getYear('2021-22').revenue.value).toBe(41_290_000)
    expect(getYear('2021-22').reportedProfit.value).toBeCloseTo(2_980_000)
    expect(result.records.find(r => r.source.id === 'S1166')?.disposition).toBe('superseded')
  })
  it('normalizes all revenue and reported profit figures', () => {
    const expected = [
      [1_840_000, -310_000], [9_640_000, 410_000], [21_470_000, 1_820_000],
      [19_830_000, -2_260_000], [null, null], [41_290_000, 2_980_000],
      [63_800_000, 5_400_000], [891_000, 77_000], [112_460_000, 10_230_000],
    ]
    result.years.forEach((row, i) => {
      const [r,p] = expected[i]
      if (r === null) expect(row.revenue.value).toBeNull()
      else expect(row.revenue.value).toBeCloseTo(r)
      if (p === null) expect(row.reportedProfit.value).toBeNull()
      else expect(row.reportedProfit.value).toBeCloseTo(p)
    })
  })
  it.each([
    ['2016-17', -16.85], ['2017-18', 4.25], ['2018-19', 8.48], ['2019-20', -11.40],
    ['2021-22', 7.22], ['2022-23', 8.46], ['2023-24', 8.64], ['2024-25', 9.10],
  ])('verifies reported profit margin %s', (year, expected) => {
    expect(Number(getYear(year).profitMargin.value!.toFixed(2))).toBe(expected)
  })
  it.each([
    ['2017-18', 423.91], ['2018-19', 122.72], ['2019-20', -7.64],
    ['2022-23', 54.52], ['2023-24', -98.60], ['2024-25', 12521.77],
  ])('verifies revenue growth %s', (year, expected) => {
    expect(Number(getYear(year).revenueGrowth.value!.toFixed(2))).toBe(expected)
  })
  it('preserves the suspected unit anomaly and flags both affected edges', () => {
    expect(getYear('2023-24').revenue.value).toBe(891_000)
    const issue = result.issues.find(i => i.code === 'suspected_unit_anomaly')!
    expect(issue.classification).toBe('suspected')
    expect(getYear('2023-24').revenue.warningIds).toContain(issue.id)
    expect(getYear('2023-24').profitMargin.warningIds).toContain(issue.id)
    expect(getYear('2024-25').revenueGrowth.warningIds).toContain(issue.id)
    expect(getYear('2024-25').profitMargin.warningIds).not.toContain(issue.id)
  })
  it('traces the corrected growth to both original inputs', () => {
    const growth = getYear('2024-25').revenueGrowth
    expect(growth.sources).toEqual([{ id: 'S1239', index: 17 }, { id: 'S1266', index: 18 }])
    expect(growth.inputs).toEqual({ current: 112_460_000, previous: 891_000 })
  })
  it('does not bridge the missing FY', () => {
    expect(getYear('2020-21').status).toBe('missing')
    expect(getYear('2020-21').revenue.value).toBeNull()
    expect(getYear('2021-22').revenueGrowth.value).toBeNull()
    expect(getYear('2021-22').reportedProfitGrowth.value).toBeNull()
  })
  it('describes profit/loss transitions without misleading percentages', () => {
    expect(getYear('2017-18').reportedProfitGrowth.reason).toBe('Turned profitable.')
    expect(getYear('2017-18').reportedProfitGrowth.value).toBeNull()
    expect(getYear('2019-20').reportedProfitGrowth.reason).toBe('Turned loss-making.')
    expect(getYear('2019-20').reportedProfitGrowth.value).toBeNull()
  })
  it.each([
    ['2018-19', 343.90], ['2022-23', 81.21], ['2023-24', -98.57], ['2024-25', 13185.71],
  ])('verifies reported profit growth %s', (year, expected) => {
    expect(Number(getYear(year).reportedProfitGrowth.value!.toFixed(2))).toBe(expected)
  })
  it('flags matching loan records without inferring their relationship', () => {
    const issue = result.issues.find(i => i.code === 'loan_chronology')!
    expect(issue.classification).toBe('suspected')
    expect(issue.sources.map(s => s.id)).toEqual(['S1190', 'S1102'])
  })
  it('flags inconsistent date representation, mixed units and source order', () => {
    expect(result.issues.map(i => i.code)).toEqual(expect.arrayContaining(['normalized_date', 'mixed_units', 'unsorted_filings']))
  })
})
