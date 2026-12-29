import type { ReactNode } from 'react'
import type { FinancialRow } from '../types/company'
import type { SourceRef } from '../types/filing'
import { fyLabel } from '../utils/display'

export type Detail = { type: 'source'; index: number } | { type: 'financial'; row: FinancialRow } | { type: 'issue'; id: string } | { type: 'warnings'; ids: string[] }
export type OpenDetail = (detail: Detail) => void
export function SourceLinks({ sources, open, limit = 3 }: { sources: SourceRef[]; open: OpenDetail; limit?: number }) {
  const visible = sources.slice(0, limit)
  return <span className="source-links">{visible.map(source =>
    <button type="button" className="source-link" key={source.index} onClick={() => open({ type:'source', index:source.index })}
      title={'Original filing at array index ' + source.index}>{source.id ?? 'Record'} <span>#{source.index + 1}</span></button>
  )}{sources.length > limit && <span className="muted small">+{sources.length - limit} more</span>}</span>
}
export function SectionTitle({ id, title, description, children }: { id: string; title: string; description?: string; children?: ReactNode }) {
  return <div className="section-heading"><div><h2 id={id}>{title}</h2>{description && <p>{description}</p>}</div>{children && <div className="section-actions">{children}</div>}</div>
}
export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className="empty-state"><div className="empty-mark" aria-hidden="true">—</div><h3>{title}</h3><p>{description}</p>{children}</div>
}
export function Pagination({ page, pages, onChange, label = 'Page' }: { page: number; pages: number; onChange: (page: number) => void; label?: string }) {
  if (pages <= 1) return null
  return <div className="pagination" aria-label={label + ' pagination'}>
    <button type="button" className="button button-small" disabled={page === 0} onClick={() => onChange(page - 1)}>← Previous</button>
    <span aria-live="polite">{label} {page + 1} of {pages}</span>
    <button type="button" className="button button-small" disabled={page >= pages - 1} onClick={() => onChange(page + 1)}>Next →</button>
  </div>
}
export function WarningLink({ ids, open, text = 'Review warning' }: { ids: string[]; open: OpenDetail; text?: string }) {
  if (!ids.length) return null
  return <button type="button" className="warning-link" onClick={() => open(ids.length === 1 ? {type:'issue',id:ids[0]} : {type:'warnings',ids})} title={ids.length + ' related data-quality warning(s)'}>
    <span aria-hidden="true">⚠</span> {text}{ids.length > 1 ? ' (' + ids.length + ')' : ''}
  </button>
}
export function StatusPill({ status }: { status: string }) {
  const labels: Record<string, string> = { reported:'Selected', available:'Available', selected:'Selected', duplicate:'Duplicate', superseded:'Superseded', conflict:'Conflict', invalid:'Invalid', missing:'Missing', unusable:'Unusable', suspected:'Suspected anomaly', confirmed:'Confirmed finding', information:'Information' }
  const tone = ['conflict','invalid','missing','unusable','suspected'].includes(status) ? 'warn' :
    ['duplicate','superseded','information','available'].includes(status) ? 'muted' : 'good'
  return <span className={'status-pill ' + tone}>{labels[status] ?? status}</span>
}
export function FinancialYearLink({ row, open }: { row: FinancialRow; open: OpenDetail }) {
  return <button type="button" className="text-button" onClick={() => open({type:'financial',row})}>FY {fyLabel(row.year.label)}</button>
}
