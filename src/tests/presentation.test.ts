import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { processDataset, processJSON } from '../engine/processDataset'
import { buildCompanyFacts, buildStory, latestSelectedYear } from '../engine/buildStory'
import { buildTimeline } from '../engine/buildTimeline'
import { money, scaledAmount } from '../utils/display'
import { accounts, dataset } from './fixtures'

const sample = processJSON(readFileSync(new URL('../../public/data/filings.json',import.meta.url),'utf8'))
describe('Story and source presentation',()=>{
  it('builds the sample story from evidence, not hardcoded content',()=>{
    const story = buildStory(sample)
    expect(story.map(s=>s.text).join(' ')).toContain('₹11.246 Cr')
    expect(story.flatMap(s=>s.sources).map(s=>s.id)).toContain('S1266')
    expect(story.some(s=>s.text.includes('possible unit anomaly in FY 2023–24'))).toBe(true)
  })
  it('generates facts dynamically for an independent company',()=>{
    const company = processDataset(dataset(
      {id:'create',form:'Incorporation',filed:'2020-02-01',financial_year:null,capital_inr:200000,directors:['A']},
      {id:'return',form:'Annual return',filed:'2021-11-01',financial_year:'2020-21',shareholders:7},
      accounts('account','2020-21',{revenue:16,profit:0})
    ))
    expect(buildCompanyFacts(company).map(f=>f.value)).toEqual(['1 Feb 2020','₹2.00 L','7'])
    expect(buildStory(company).some(entry=>entry.text.includes('₹16.00 L')&&entry.sources.some(s=>s.id==='account'))).toBe(true)
    expect(latestSelectedYear(company)?.reportedProfit.value).toBe(0)
  })
  it('does not choose a shareholder count from competing latest returns',()=>{
    const company = processDataset(dataset(
      {id:'a',form:'Annual return',filed:'2024-01-01',financial_year:'2022-23',shareholders:2},
      {id:'b',form:'Annual return',filed:'2024-02-01',financial_year:'2022-23',shareholders:3},
    ))
    expect(buildCompanyFacts(company)[2].value).toBe('Unavailable')
  })
  it('uses latest selected accounts rather than older usable amounts when latest is incomplete',()=>{
    const company = processDataset(dataset(accounts('a','2020-21'),accounts('b','2021-22',{revenue:null,profit:null})))
    expect(latestSelectedYear(company)?.selected?.id).toBe('b')
    expect(latestSelectedYear(company)?.revenue.value).toBeNull()
  })
  it('returns safe empty states and never substitutes zero for null',()=>{
    const company = processDataset(dataset())
    expect(buildStory(company)).toEqual([])
    expect(buildCompanyFacts(company).map(f=>f.value)).toEqual(['Unavailable','Unavailable','Unavailable'])
    expect(money(0)).toBe('₹0.00')
    expect(scaledAmount(null)).toBe('—')
    expect(scaledAmount(0)).toBe('0.00')
  })
})
describe('Calendar timeline',()=>{
  it('orders events by normalized calendar date, excludes duplicate and superseded filings',()=>{
    const timeline=buildTimeline(sample)
    const events=timeline.years.flatMap(y=>y.events)
    expect(events).toHaveLength(17)
    expect(timeline.excluded).toBe(2)
    expect(events.map(e=>e.date)).toEqual(events.map(e=>e.date).sort())
    expect(events.find(e=>e.sources[0].id==='S1129')?.date).toBe('2021-01-12')
    expect(events.find(e=>e.sources[0].id==='S1129')?.description).toContain('2019–20')
    expect(events.find(e=>e.sources[0].id==='S1171')?.sources.map(s=>s.id)).toContain('S1166')
  })
  it('preserves loan uncertainty and flags chronological concern',()=>{
    const events=buildTimeline(sample).years.flatMap(y=>y.events)
    expect(events.find(e=>e.sources[0].id==='S1190')?.warningIds.length).toBeGreaterThan(0)
    expect(events.find(e=>e.sources[0].id==='S1190')?.description).toContain('no outstanding balance inferred')
  })
  it('excludes undated records without changing the source array',()=>{
    const input=dataset(accounts('a','2020-21',{filed:'bad'}),accounts('b','2021-22',{filed:'2023-01-01'}))
    const processed=processDataset(input)
    const timeline=buildTimeline(processed)
    expect(timeline.undated).toBe(1)
    expect(timeline.years.map(y=>y.year)).toEqual(['2023'])
    expect(processed.records).toHaveLength(2)
  })
})
