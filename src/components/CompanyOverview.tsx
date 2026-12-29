import { useMemo } from 'react'
import type { ProcessedCompany } from '../types/company'
import { buildCompanyFacts, buildStory, latestSelectedYear } from '../engine/buildStory'
import { dateLabel, fyLabel, money, percent } from '../utils/display'
import { SourceLinks, WarningLink, type OpenDetail } from './common'

export default function CompanyOverview({ company, open }: { company: ProcessedCompany; open: OpenDetail }) {
  const facts = useMemo(() => buildCompanyFacts(company), [company])
  const story = useMemo(() => buildStory(company), [company])
  const latest = latestSelectedYear(company)
  const firstYear = company.years[0]?.year.label
  const lastYear = company.years.at(-1)?.year.label
  const suspect = company.issues.filter(issue => issue.classification === 'suspected').length
  const confirmed = company.issues.filter(issue => issue.classification === 'confirmed').length
  const selected = company.years.filter(row => row.selected !== null).length
  const filingDate = latest?.selected ? company.records[latest.selected.index]?.filed : null
  const warningIds = [...new Set([...(latest?.revenue.warningIds ?? []), ...(latest?.revenueGrowth.warningIds ?? [])])]
  return <section id="overview" aria-labelledby="company-heading" className="company-section">
    <div className="company-heading">
      <div>
        <div className="eyebrow">Company overview</div>
        <h1 id="company-heading">{company.company ?? 'Company name unavailable'}</h1>
        <div className="company-subline">
          {firstYear && lastYear && <span>FY {fyLabel(firstYear)}{firstYear !== lastYear ? ' → ' + fyLabel(lastYear) : ''}</span>}
          <span>{company.records.length.toLocaleString('en-IN')} source filings</span>
          <span>{selected.toLocaleString('en-IN')} selected accounts</span>
        </div>
      </div>
      <a href="#quality" className="quality-summary">
        <span className="quality-icon" aria-hidden="true">!</span>
        <span><strong>{suspect + confirmed > 0 ? (suspect + confirmed) + ' findings to review' : 'No review findings'}</strong><small>{suspect} suspected · {confirmed} confirmed</small></span>
        <span className="quality-arrow" aria-hidden="true">→</span>
      </a>
    </div>
    {company.note && <div className="dataset-note"><span aria-hidden="true">ⓘ</span> {company.note}</div>}
    <div className="metric-section-heading"><h2>Latest selected accounts</h2><span>{latest ? 'FY ' + fyLabel(latest.year.label) + (filingDate ? ' · Filed ' + dateLabel(filingDate) : '') : 'No selected accounts'}</span></div>
    {latest && lastYear && latest.year.label !== lastYear && <div className="inline-notice">Later reporting years are present but have no selected accounts. The figures below are from FY {fyLabel(latest.year.label)}.</div>}
    <div className="metric-grid">
      <article className="panel metric-card">
        <div className="metric-label">Revenue</div><strong className="metric-number">{money(latest?.revenue.value ?? null)}</strong>
        <div className="metric-caption">{latest?.revenueGrowth.value !== null && latest?.revenueGrowth.value !== undefined ? <span className={warningIds.length ? 'caution-text' : latest.revenueGrowth.value >= 0 ? 'positive' : 'negative'}>{percent(latest.revenueGrowth.value, true)} YoY{warningIds.length ? ' · as reported' : ''}</span> : 'YoY unavailable'}</div>
        {latest && <div className="metric-foot"><button className="text-button" type="button" onClick={() => open({type:'financial',row:latest})}>View calculation →</button><WarningLink ids={warningIds} open={open}/></div>}
      </article>
      <article className="panel metric-card">
        <div className="metric-label">Reported profit</div><strong className="metric-number">{money(latest?.reportedProfit.value ?? null)}</strong>
        <div className="metric-caption">{latest?.reportedProfitGrowth.value !== null && latest?.reportedProfitGrowth.value !== undefined ? <span className={latest.reportedProfitGrowth.warningIds.length ? 'caution-text' : latest.reportedProfitGrowth.value >= 0 ? 'positive' : 'negative'}>{percent(latest.reportedProfitGrowth.value, true)} YoY{latest.reportedProfitGrowth.warningIds.length ? ' · as reported' : ''}</span> : latest?.reportedProfitGrowth.status === 'transition' ? latest.reportedProfitGrowth.reason : 'YoY unavailable'}</div>
        {latest && <div className="metric-foot"><button className="text-button" type="button" onClick={() => open({type:'financial',row:latest})}>View calculation →</button><WarningLink ids={[...new Set([...latest.reportedProfit.warningIds, ...latest.reportedProfitGrowth.warningIds])]} open={open}/></div>}
      </article>
      <article className="panel metric-card">
        <div className="metric-label">Reported profit margin</div><strong className="metric-number">{latest?.profitMargin.value != null ? percent(latest.profitMargin.value) : 'Unavailable'}</strong>
        <div className="metric-caption">Reported profit ÷ revenue</div>
        {latest && <div className="metric-foot"><button className="text-button" type="button" onClick={() => open({type:'financial',row:latest})}>View calculation →</button><WarningLink ids={latest.profitMargin.warningIds} open={open}/></div>}
      </article>
    </div>
    <div className="overview-grid">
      <div className="panel story-panel">
        <div className="panel-heading"><h2>The company in one minute</h2><span className="subtle-label">From filings</span></div>
        {story.length ? <div className="story-lines">{story.map((claim, i) =>
          <div key={i} className={'story-line' + (i === story.length - 1 && (claim.warningIds?.length ?? 0) > 0 ? ' story-caution' : '')}>
            <p>{claim.text}</p>
            {claim.sources.length > 0 && <SourceLinks sources={claim.sources} open={open} limit={4}/>}
            {claim.warningIds && claim.warningIds.length > 0 && <WarningLink ids={claim.warningIds} open={open} text="Review findings"/>}
          </div>)}</div> : <p className="muted">No company story can be generated without filings.</p>}
      </div>
      <aside className="panel facts-panel" aria-label="Company facts">
        <div className="panel-heading"><h2>Company facts</h2></div>
        <dl className="fact-list">
          {facts.map(fact => <div key={fact.label} className="fact-item"><dt>{fact.label}</dt><dd>{fact.value}</dd>{fact.context && <span className="fact-context">{fact.context}</span>}
            {fact.sources.length > 0 && <SourceLinks sources={fact.sources} open={open}/>}</div>)}
        </dl>
      </aside>
    </div>
  </section>
}
