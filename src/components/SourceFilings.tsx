import { useMemo, useState } from 'react'
import type { ProcessedCompany } from '../types/company'
import { dateLabel, formLabel, fyLabel } from '../utils/display'
import { EmptyState, Pagination, SectionTitle, StatusPill, type OpenDetail } from './common'
const PAGE_SIZE = 12
export default function SourceFilings({ company, open }: {company: ProcessedCompany; open: OpenDetail}) {
  const [query,setQuery] = useState('')
  const [status,setStatus] = useState('all')
  const [page,setPage] = useState(0)
  const records = useMemo(()=>company.records.filter(r => {
    if (status !== 'all' && r.disposition !== status) return false
    const value = [r.source.id, r.form, r.filed, r.financialYear?.label, r.disposition, String(r.source.index+1)].filter(Boolean).join(' ').toLowerCase()
    return value.includes(query.trim().toLowerCase())
  }),[company,query,status])
  return <section id="filings" className="content-section" aria-labelledby="filings-heading">
    <SectionTitle id="filings-heading" title="Source filings" description="All original records remain accessible, including duplicates and superseded accounts."/>
    <div className="panel table-panel">
      <div className="filing-filters"><label className="search-label"><span className="visually-hidden">Search filings</span><input type="search" placeholder="Search ID, form or financial year" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/></label>
        <label className="select-label">Disposition <select value={status} onChange={e=>{setStatus(e.target.value);setPage(0)}}><option value="all">All records</option>{['available','selected','duplicate','superseded','conflict','invalid'].map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label><span className="muted small">{records.length} of {company.records.length} records</span>
      </div>
      {!records.length ? <EmptyState title="No matching filings" description="Change the search or disposition filter."/>:
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Source filing records"><table>
        <thead><tr><th>Source record</th><th>Filing type</th><th>Recorded date</th><th>Financial year</th><th>Disposition</th><th>Evidence</th></tr></thead>
        <tbody>{records.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(record=><tr key={record.source.index}>
          <td><strong>{record.source.id ?? 'No ID'}</strong><span className="cell-sub">Record #{record.source.index+1}</span></td><td>{formLabel(record.form)}</td>
          <td>{dateLabel(record.filed)}</td><td>{record.financialYear ? fyLabel(record.financialYear.label) : '—'}</td><td><StatusPill status={record.disposition}/></td>
          <td><button type="button" className="text-button" onClick={()=>open({type:'source',index:record.source.index})}>View original →</button></td>
        </tr>)}</tbody>
      </table></div>}
      <Pagination page={page} pages={Math.ceil(records.length/PAGE_SIZE)} onChange={setPage}/>
      <div className="table-note">Record numbers refer to original JSON order (one-based display; zero-based array index in details).</div>
    </div>
  </section>
}
