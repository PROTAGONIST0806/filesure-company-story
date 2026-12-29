import { useMemo, useState } from 'react'
import { buildTimeline } from '../engine/buildTimeline'
import type { ProcessedCompany } from '../types/company'
import type { TimelineEvent } from '../types/presentation'
import { dateLabel } from '../utils/display'
import { EmptyState, Pagination, SectionTitle, SourceLinks, WarningLink, type OpenDetail } from './common'

const labels = { finance:'Financial accounts', ownership:'Ownership & incorporation', leadership:'Leadership', capital:'Capital & loans', other:'Other filings' }
const PAGE_SIZE = 12
export default function CompanyTimeline({ company, open }: {company: ProcessedCompany; open: OpenDetail}) {
  const timeline = useMemo(() => buildTimeline(company), [company])
  const [category, setCategory] = useState('all')
  const [order, setOrder] = useState('oldest')
  const [page, setPage] = useState(0)
  const filtered = useMemo(() => {
    const list = timeline.years.flatMap(group => group.events).filter(event => category === 'all' || event.category === category)
    return order === 'newest' ? [...list].reverse() : list
  }, [timeline, category, order])
  const groups = new Map<string, TimelineEvent[]>()
  for (const event of filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
    const year = event.date.slice(0,4)
    const group = groups.get(year) ?? []; group.push(event); groups.set(year, group)
  }
  return <section id="timeline" className="content-section" aria-labelledby="timeline-heading">
    <SectionTitle id="timeline-heading" title="Corporate timeline" description="Calendar filing dates, distinct from the financial reporting years.">
      <label className="select-label">Event type <select value={category} onChange={e=>{setCategory(e.target.value);setPage(0)}}><option value="all">All events</option>{Object.entries(labels).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
      <label className="select-label">Order <select value={order} onChange={e=>{setOrder(e.target.value);setPage(0)}}><option value="oldest">Oldest first</option><option value="newest">Newest first</option></select></label>
    </SectionTitle>
    <div className="panel timeline-panel">
      <div className="list-meta"><span>{filtered.length.toLocaleString('en-IN')} dated events</span><span>Dates indicate filings, not verified event-effective dates.</span></div>
      {!filtered.length ? <EmptyState title="No events to show" description="No dated filings match the current selection."/> :
        <div className="timelines">{[...groups].map(([year,events])=><div className="timeline-year" key={year}>
          <div className="timeline-year-label"><strong>{year}</strong><span>{events.length} {events.length===1?'event':'events'}</span></div>
          <div className="timeline-events">{events.map(event=><article className="timeline-event" key={event.key}>
            <span className={'timeline-dot '+event.category} aria-hidden="true"/>
            <div className="timeline-event-top"><time dateTime={event.date}>{dateLabel(event.date)}</time><span className={'event-category '+event.category}>{labels[event.category]}</span></div>
            <h3>{event.title}</h3><p>{event.description}</p>
            <div className="event-evidence"><SourceLinks sources={event.sources} open={open}/><WarningLink ids={event.warningIds} open={open}/></div>
          </article>)}</div>
        </div>)}</div>}
      <Pagination page={page} pages={Math.ceil(filtered.length/PAGE_SIZE)} onChange={setPage}/>
      {(timeline.undated > 0 || timeline.excluded > 0) && <div className="table-note">
        {timeline.excluded > 0 && <span>{timeline.excluded} duplicate/superseded record(s) omitted from the timeline. </span>}
        {timeline.undated > 0 && <span>{timeline.undated} record(s) lack valid dates. </span>}
        All originals remain in <a href="#filings">source filings</a>.
      </div>}
    </div>
  </section>
}
