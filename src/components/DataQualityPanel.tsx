import { useMemo, useState } from 'react'
import type { ProcessedCompany } from '../types/company'
import type { Classification } from '../types/filing'
import { EmptyState, Pagination, SectionTitle, SourceLinks, StatusPill, type OpenDetail } from './common'

const PAGE_SIZE = 8
const priority = { suspected: 0, confirmed: 1, information: 2 }
const descriptions: Record<string, string> = {
  duplicate_filing: 'Counting both copies would double-count the same reported accounts.',
  accounts_revision: 'Earlier reported values remain in the dataset but are not used for financial calculations.',
  filing_id_conflict: 'The same identifier points to incompatible data; automatic selection could be misleading.',
  accounts_conflict: 'Multiple accounts could lead to different reported figures for the same financial year.',
  missing_accounts: 'The source does not contain identifiable accounts for this period; adjacent YoY comparisons cannot be made.',
  extreme_revenue_change: 'The change reaches the configured extreme-change ratio (or its reciprocal). Real growth or decline is possible.',
  suspected_unit_anomaly: 'A sharp change reverses in the following year while margins remain similar. This is not proof of an incorrect unit.',
  loan_chronology: 'Matching lender and amount do not establish that the two filings describe the same loan.',
  mixed_units: 'Comparing raw numbers across rupees, lakhs and crores would be incorrect.',
  normalized_date: 'Equivalent dates can appear different if compared as raw text.',
  unsorted_filings: 'Input array order does not necessarily reflect the chronology of recorded filing dates.',
  invalid_date: 'An invalid date cannot establish an event date or chronology.',
  unsupported_unit: 'Without a supported unit the monetary value cannot be interpreted reliably.',
  missing_amount: 'Missing is not zero. The metric is left unavailable.',
  invalid_amount: 'The reported value cannot be used as a safe numeric amount.',
  negative_revenue: 'Negative revenue is unusual and may invalidate comparisons.',
}
export function issueImpact(code: string): string {
  return descriptions[code] ?? 'This source-data limitation may affect the availability or interpretation of derived information.'
}
export default function DataQualityPanel({ company, open }: {company: ProcessedCompany; open: OpenDetail}) {
  const [filter,setFilter] = useState<'all'|Classification>('all')
  const [page,setPage] = useState(0)
  const counts = useMemo(() => company.issues.reduce((c, i) => { c[i.classification]++; return c }, { suspected:0, confirmed:0, information:0 }), [company])
  const filtered = useMemo(() => company.issues.filter(i => filter === 'all' || i.classification === filter)
    .sort((a,b)=>priority[a.classification]-priority[b.classification]), [company, filter])
  return <section id="quality" className="content-section" aria-labelledby="quality-heading">
    <SectionTitle id="quality-heading" title="Data quality & verification" description="Reported facts, confirmed data issues and suspected anomalies are kept separate."/>
    <div className="quality-stat-grid">
      {([['suspected','Suspected anomalies','Need independent verification'],['confirmed','Confirmed findings','Observed in the supplied data'],['information','Informational notices','Normalization and data context']] as const).map(([kind,label,hint])=>
        <button type="button" key={kind} className={'panel quality-stat '+(filter===kind?'selected-filter':'')} aria-pressed={filter===kind} onClick={()=>{setFilter(filter===kind?'all':kind);setPage(0)}}>
          <span>{label}</span><strong>{counts[kind]}</strong><small>{hint}</small>
        </button>)}
    </div>
    <div className="panel quality-panel">
      <div className="list-meta"><div className="filter-buttons" aria-label="Filter findings">
        {(['all','suspected','confirmed','information'] as const).map(kind=><button type="button" key={kind} className={'filter-button '+(filter===kind?'active':'')} aria-pressed={filter===kind} onClick={()=>{setFilter(kind);setPage(0)}}>{kind === 'all' ? 'All findings' : kind[0].toUpperCase()+kind.slice(1)}</button>)}
      </div><span>{filtered.length} findings</span></div>
      {filtered.length ? <div className="issue-list">{filtered.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(issue=>
        <article key={issue.id} className={'issue-card '+issue.classification}>
          <div className="issue-top"><StatusPill status={issue.classification}/>{issue.years.length > 0 && <span className="issue-years">{issue.years.slice(0,4).join(' · ')}{issue.years.length>4?' · …':''}</span>}</div>
          <h3>{issue.message}</h3><p>{issueImpact(issue.code)}</p><p className="issue-handling"><strong>Handling:</strong> {issue.handling}</p>
          <div className="issue-bottom"><SourceLinks sources={issue.sources} open={open}/><button type="button" className="text-button" onClick={()=>open({type:'issue',id:issue.id})}>View evidence →</button></div>
        </article>)}</div> : <EmptyState title="No matching findings" description="No data-quality findings match this filter. This is not independent assurance of the filings."/>}
      <Pagination page={page} pages={Math.ceil(filtered.length/PAGE_SIZE)} onChange={setPage}/>
      <div className="table-note">Revenue warning threshold: {company.options.revenueChangeFactor}× or its reciprocal. Similar-margin threshold: {company.options.marginSimilarityPoints} percentage points. Missing accounts are not evidence of filing non-compliance.</div>
    </div>
  </section>
}
