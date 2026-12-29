import { useEffect, useRef, useState } from 'react'
import type { Metric, ProcessedCompany } from '../types/company'
import type { SourceRef } from '../types/filing'
import { dateLabel, fyLabel, formLabel, money, percent } from '../utils/display'
import { formatINR } from '../utils/formatters'
import { issueImpact } from './DataQualityPanel'
import { EmptyState, Pagination, SourceLinks, StatusPill, type Detail, type OpenDetail } from './common'
const EVIDENCE_PAGE = 16
function EvidenceList({ sources, open }: {sources: SourceRef[]; open: OpenDetail}) {
  const [page,setPage] = useState(0)
  if (!sources.length) return <p className="muted small">No individual source filing available for this finding.</p>
  return <div className="evidence-list"><SourceLinks sources={sources.slice(page*EVIDENCE_PAGE,(page+1)*EVIDENCE_PAGE)} open={open} limit={EVIDENCE_PAGE}/>
    <Pagination page={page} pages={Math.ceil(sources.length/EVIDENCE_PAGE)} onChange={setPage}/></div>
}
function MetricDetails({metric,title,kind,open,company}: {metric:Metric;title:string;kind:'amount'|'growth'|'margin';open:OpenDetail;company:ProcessedCompany}) {
  const inputNames:Record<string,string> = {rawAmount:'Raw amount (reported unit)',unitMultiplier:'Unit multiplier',current:'Current FY (INR)',previous:'Previous FY (INR)',revenue:'Revenue (INR)',reportedProfit:'Reported profit (INR)'}
  return <article className="formula-card">
    <div className="formula-heading"><h3>{title}</h3><strong>{metric.value === null ? 'Unavailable' : kind==='amount'?money(metric.value):percent(metric.value,kind==='growth')}</strong></div>
    <div className="formula">{metric.formula}</div>
    <dl className="operand-list">{Object.entries(metric.inputs).map(([key,value])=><div key={key}><dt>{inputNames[key]??key}</dt><dd>{value===null?'Unavailable':key==='rawAmount'||key==='unitMultiplier'?String(value):String(value)+' INR'}</dd></div>)}</dl>
    {metric.value!==null&&<p className="small muted">Unrounded derived value: <code>{String(metric.value)}</code>{kind==='amount'?' INR':'%'}</p>}
    {metric.reason&&<p className="formula-reason">{metric.reason}</p>}
    <EvidenceList sources={metric.sources} open={open}/>
    {metric.warningIds.map(id=><button type="button" key={id} className="warning-link detail-warning" onClick={()=>open({type:'issue',id})}>⚠ {company.issues.find(i=>i.id===id)?.message??'Related warning'}</button>)}
  </article>
}
function RelatedIssues({company,index,open}: {company:ProcessedCompany;index:number;open:OpenDetail}) {
  const [page,setPage]=useState(0)
  const issues=company.issues.filter(i=>i.sources.some(s=>s.index===index))
  if(!issues.length) return <p className="muted small">No data-quality findings reference this record.</p>
  return <><div className="related-issues">{issues.slice(page*12,(page+1)*12).map(i=><button type="button" key={i.id} className="text-button" onClick={()=>open({type:'issue',id:i.id})}>{i.message} →</button>)}</div><Pagination page={page} pages={Math.ceil(issues.length/12)} onChange={setPage}/></>
}
export default function SourceDetails({ detail, company, open, close, back, canBack }: {detail:Detail;company:ProcessedCompany;open:OpenDetail;close:()=>void;back:()=>void;canBack:boolean}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(()=>{const node=dialog.current; if(node&&!node.open) node.showModal();return()=>{if(node?.open)node.close()}},[])
  useEffect(()=>{body.current?.scrollTo(0,0); heading.current?.focus()},[detail])
  const record = detail.type==='source'?company.records[detail.index]:undefined
  const issue = detail.type==='issue'?company.issues.find(i=>i.id===detail.id):undefined
  const row = detail.type==='financial'?detail.row:undefined
  const warnings = detail.type==='warnings' ? company.issues.filter(i=>detail.ids.includes(i.id)) : undefined
  const title = warnings ? 'Related data-quality warnings' : record ? (record.source.id??'Unnamed filing')+' · original filing' : issue ? 'Data-quality evidence' : row ? 'FY '+fyLabel(row.year.label)+' · calculations' : 'Evidence unavailable'
  return <dialog ref={dialog} className="evidence-dialog" aria-labelledby="evidence-title" onCancel={event=>{event.preventDefault();close()}} onClick={event=>{if(event.target===event.currentTarget)close()}}>
    <div className="dialog-header">
      <div>{canBack&&<button type="button" className="text-button back-link" onClick={back}>← Back</button>}<h2 ref={heading} tabIndex={-1} id="evidence-title">{title}</h2></div>
      <button type="button" className="icon-button" aria-label="Close evidence" onClick={close}>×</button>
    </div>
    <div className="dialog-body" ref={body}>
      {warnings ? <><p>Select a warning to inspect its evidence and original filings.</p><div className="warning-dialog-list">{warnings.map(w=><article key={w.id} className="formula-card"><StatusPill status={w.classification}/><h3>{w.message}</h3><p className="small muted">{w.handling}</p><button type="button" className="text-button" onClick={()=>open({type:'issue',id:w.id})}>View evidence →</button></article>)}</div></> : record ? <>
        <div className="detail-meta"><StatusPill status={record.disposition}/><span>Record #{record.source.index+1} · array index {record.source.index}</span></div>
        <dl className="detail-grid"><div><dt>Filing type</dt><dd>{formLabel(record.form)}</dd></div><div><dt>Normalized filing date</dt><dd>{dateLabel(record.filed)}</dd></div><div><dt>Financial year</dt><dd>{record.financialYear?fyLabel(record.financialYear.label):'Unavailable / not applicable'}</dd></div><div><dt>Normalized monetary unit</dt><dd>{record.unit??'Not applicable / unavailable'}</dd></div>{record.form==='accounts'&&<><div><dt>Revenue (INR)</dt><dd>{formatINR(record.revenueINR)}</dd></div><div><dt>Reported profit (INR)</dt><dd>{formatINR(record.reportedProfitINR)}</dd></div></>}</dl>
        <h3>Processing decision</h3><p>{record.decision}</p>
        {record.related.length>0&&<><h3>Related filings</h3><EvidenceList key={'related'+record.source.index} sources={record.related} open={open}/></>}
        <div className="raw-header"><h3>Original JSON record</h3><span className="muted small">Unmodified source values</span></div>
        <pre className="raw-json">{JSON.stringify(record.raw,null,2)??String(record.raw)}</pre>
        <h3>Related findings</h3>
        <RelatedIssues key={record.source.index} company={company} index={record.source.index} open={open}/>
      </> : issue ? <>
        <StatusPill status={issue.classification}/><h3 className="issue-dialog-title">{issue.message}</h3><p>{issueImpact(issue.code)}</p>
        <h3>How it is handled</h3><p>{issue.handling}</p>
        {issue.years.length>0&&<p><strong>Reporting years:</strong> {issue.years.join(', ')}</p>}
        {issue.path&&<p><strong>Source field:</strong> <code>{issue.path}</code></p>}
        {issue.details&&<><h3>Recorded evidence / parameters</h3><pre className="raw-json">{JSON.stringify(issue.details,null,2)}</pre></>}
        <h3>Original filing references</h3><EvidenceList key={issue.id} sources={issue.sources} open={open}/>
      </> : row ? <>
        <div className="detail-meta"><StatusPill status={row.status}/><span>Financial reporting year, not filing date</span></div>
        <p>{row.decision}</p><h3>Account candidates</h3><EvidenceList key={'candidates'+row.year.label} sources={row.candidates} open={open}/>
        {row.selected&&<p className="small">Selected record: <SourceLinks sources={[row.selected]} open={open}/></p>}
        <MetricDetails key={row.year.label+'r'} title="Revenue" metric={row.revenue} kind="amount" open={open} company={company}/>
        <MetricDetails key={row.year.label+'p'} title="Reported profit" metric={row.reportedProfit} kind="amount" open={open} company={company}/>
        <MetricDetails key={row.year.label+'g'} title="Revenue year-on-year" metric={row.revenueGrowth} kind="growth" open={open} company={company}/>
        <MetricDetails key={row.year.label+'pg'} title="Reported profit year-on-year" metric={row.reportedProfitGrowth} kind="growth" open={open} company={company}/>
        <MetricDetails key={row.year.label+'m'} title="Reported profit margin" metric={row.profitMargin} kind="margin" open={open} company={company}/>
      </> : <EmptyState title="Evidence unavailable" description="The referenced entry could not be found in this dataset."/>}
    </div>
    <div className="dialog-footer"><button type="button" className="button" onClick={close}>Close</button></div>
  </dialog>
}
