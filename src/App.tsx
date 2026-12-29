import { useCallback, useEffect, useState } from 'react'
import { useCompanyData } from './hooks/useCompanyData'
import CompanyOverview from './components/CompanyOverview'
import FinancialOverview from './components/FinancialOverview'
import CompanyTimeline from './components/CompanyTimeline'
import DataQualityPanel from './components/DataQualityPanel'
import SourceFilings from './components/SourceFilings'
import SourceDetails from './components/SourceDetails'
import DatasetLoader from './components/DatasetLoader'
import { EmptyState, type Detail } from './components/common'

export default function App() {
  const data = useCompanyData()
  const [stack,setStack] = useState<Detail[]>([])
  const company = data.company
  const open = useCallback((detail:Detail)=>setStack(old=>{
    const previous = old.at(-1)
    if(previous?.type===detail.type && (
      (detail.type==='source'&&previous.type==='source'&&detail.index===previous.index) ||
      (detail.type==='issue'&&previous.type==='issue'&&detail.id===previous.id) ||
      (detail.type==='financial'&&previous.type==='financial'&&detail.row.year.label===previous.row.year.label))) return old
    return [...old.slice(-19),detail]
  }),[])
  useEffect(()=>{setStack([])},[company])
  const detail=stack.at(-1)
  const nav = [{id:'overview',label:'Overview'},{id:'financials',label:'Financials'},{id:'timeline',label:'Timeline'},{id:'quality',label:'Data quality'},{id:'filings',label:'Source filings'}]
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#overview" aria-label="Company story home"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span><strong>Company story</strong><small>Filing intelligence</small></span></a>
        <DatasetLoader filename={data.filename} busy={data.busy} isSample={data.isSample} upload={data.upload} reset={data.reset}/>
      </div>
    </header>
    {company && <nav className="section-nav" aria-label="Page sections"><div className="nav-inner">
      {nav.map(item=><a key={item.id} href={'#'+item.id}>{item.label}</a>)}<span className="local-label"><span className="local-indicator"/> Processed locally</span>
    </div></nav>}
    <main className="main" id="main">
      {data.busy&&<div className="loading-banner" role="status"><span className="loading-indicator"/> Processing filings…</div>}
      {data.error&&<div className="error-banner" role="alert"><div><strong>Dataset could not be loaded</strong><p>{data.error}{company?' The last loaded dataset remains visible.':''}</p></div><button type="button" className="button" onClick={data.reset} disabled={data.busy}>Reset to sample</button></div>}
      {company ? <div key={data.version} aria-busy={data.busy}>
        <CompanyOverview company={company} open={open}/>
        {company.status==='empty'&&<div className="panel empty-dataset"><EmptyState title="This dataset contains no filings" description="Upload another JSON file or reset to the included sample. No financial values have been inferred."/><button type="button" className="button" onClick={data.reset} disabled={data.busy}>Restore sample dataset</button></div>}
        <FinancialOverview company={company} open={open}/>
        <CompanyTimeline company={company} open={open}/>
        <DataQualityPanel company={company} open={open}/>
        <SourceFilings company={company} open={open}/>
      </div> : !data.busy && <div className="panel"><EmptyState title="No dataset loaded" description="Upload a compatible JSON file using the control above or restore the bundled sample."/></div>}
    </main>
    <footer className="site-footer"><div><strong>Company story</strong><p>Insights are derived from supplied filings, not independently verified corporate or compliance status.</p></div><p>JSON is processed in your browser. No backend or external AI service.</p></footer>
    {company&&detail&&<SourceDetails company={company} detail={detail} open={open} canBack={stack.length>1} back={()=>setStack(old=>old.slice(0,-1))} close={()=>setStack([])}/>}
  </>
}
