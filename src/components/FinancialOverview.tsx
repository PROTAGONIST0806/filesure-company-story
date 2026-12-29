import { useMemo, useState } from 'react'
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import type { FinancialRow, ProcessedCompany } from '../types/company'
import type { DisplayUnit } from '../utils/display'
import { UNITS, fyLabel, scaledAmount, percent } from '../utils/display'
import { EmptyState, Pagination, SectionTitle, StatusPill, WarningLink, type OpenDetail } from './common'

type PlotPoint = { fy: string; value: number | null; warning: boolean; row: FinancialRow }
const axisStyle = { fill: '#687789', fontSize: 11 }
function ChartTooltip({ active, payload, unit, title }: {active?: boolean; payload?: readonly { payload?: PlotPoint }[]; unit: DisplayUnit; title: string}) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return <div className="chart-tooltip"><strong>FY {fyLabel(point.fy)}</strong><span>{title}: {scaledAmount(point.value,unit)} {UNITS[unit].label}</span>
    {point.warning && <span className="caution-text">Suspected source anomaly</span>}
    <span className="muted">{point.row.selected?.id ?? 'No selected filing'}</span></div>
}
function dotFor(color: string, open: OpenDetail) {
  return (props: { cx?: number; cy?: number; payload?: PlotPoint; index?: number }) => {
    const { cx, cy, payload, index } = props
    if (cx === undefined || cy === undefined || payload?.value == null) return <g key={index}/>
    return <circle key={index} cx={cx} cy={cy} r={payload.warning ? 5 : 4} fill={payload.warning ? '#c18a27' : color} stroke="#fff" strokeWidth={1.5}
      role="button" tabIndex={0} aria-label={'View calculations for FY ' + fyLabel(payload.fy)} style={{cursor:'pointer'}}
      onClick={e=>{e.stopPropagation();open({type:'financial',row:payload.row})}}
      onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open({type:'financial',row:payload.row})}}}/>
  }
}
function TrendChart({ rows, field, unit, open }: {rows: FinancialRow[]; field: 'revenue'|'reportedProfit'; unit: DisplayUnit; open: OpenDetail}) {
  const title = field === 'revenue' ? 'Revenue' : 'Reported profit'
  const color = field === 'revenue' ? '#167b72' : '#365db0'
  const points = useMemo<PlotPoint[]>(() => rows.map(row => ({ fy: row.year.label, value: row[field].value, warning: row[field].warningIds.length > 0, row })), [rows, field])
  const hasValues = points.some(point => point.value != null)
  const plotValues = points.flatMap(point => point.value === null ? [] : [point.value])
  const low = Math.min(0,...plotValues), high = Math.max(0,...plotValues)
  const range = high - low
  const rawStep = range / 4
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)))
  const step = [1,2,2.5,3,4,5,10].find(n => n * magnitude >= rawStep)! * magnitude
  // Include zero and use evenly spaced, human-readable ticks. The fallback also
  // handles all-zero data and subnormal values without division by zero.
  const lower = range > 0 && step > 0 && Number.isFinite(step) ? Math.floor(low / step) * step : low
  const upper = range > 0 && step > 0 && Number.isFinite(step) ? Math.ceil(high / step) * step : (high || 1)
  const ticks = step > 0 && Number.isFinite(step) && (upper-lower)/step <= 10
    ? Array.from({length:Math.round((upper-lower)/step)+1},(_,index)=>lower+index*step) : undefined
  const axisFormatter = (value: number) => {
    const n = value / UNITS[unit].divisor
    if (n !== 0 && Math.abs(n) < 0.01) return n.toExponential(1)
    return new Intl.NumberFormat('en-IN', { notation: Math.abs(n) >= 100000 ? 'compact' : 'standard', maximumFractionDigits: 2 }).format(n)
  }
  const chartProps = { data: points, margin: { top: 10, right: 12, bottom: 2, left: 1 },
    onClick: (event: { activeLabel?: string | number }) => {
      const row = rows.find(r => r.year.label === event.activeLabel); if (row) open({type:'financial',row})
    }}
  const axes = <>
    <CartesianGrid stroke="#e7edf0" vertical={false} strokeDasharray="3 3"/>
    <XAxis dataKey="fy" tickFormatter={v => String(v).slice(2).replace('-', '–')} tick={axisStyle} tickLine={false} axisLine={false} minTickGap={10} padding={{left:8,right:8}}/>
    <YAxis tickFormatter={axisFormatter} tick={axisStyle} tickLine={false} axisLine={false} width={57} padding={{top:12,bottom:8}} domain={[lower,upper]} ticks={ticks}/>
    <Tooltip isAnimationActive={false} content={<ChartTooltip unit={unit} title={title}/>} cursor={{stroke:'#88a6b1',strokeDasharray:'4 4'}}/>
    <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={1}/>
  </>
  // Recharts discovers direct children by component type; the fragment is flattened by its child utilities.
  return <article className="panel chart-card">
    <div className="chart-heading"><div><h3>{title} trend</h3><span className="muted small">{UNITS[unit].label} · reporting year</span></div><span className="chart-key"><i style={{background:color}}/>{title}</span></div>
    {hasValues ? <div className="chart-container" role="group" aria-label={title + ' chart; the financial table provides an accessible equivalent'}>
      <ResponsiveContainer width="100%" height="100%">
        {field === 'revenue' ? <AreaChart {...chartProps}>{axes}<Area type="linear" dataKey="value" stroke={color} strokeWidth={2.5} fill={color} fillOpacity={0.085} connectNulls={false} dot={dotFor(color,open)} activeDot={{r:6,stroke:'#fff',strokeWidth:2,pointerEvents:'none'}} isAnimationActive={false}/></AreaChart>
        : <LineChart {...chartProps}>{axes}<Line type="linear" dataKey="value" stroke={color} strokeWidth={2.5} connectNulls={false} dot={dotFor(color,open)} activeDot={{r:6,stroke:'#fff',strokeWidth:2,pointerEvents:'none'}} isAnimationActive={false}/></LineChart>}
      </ResponsiveContainer>
    </div> : <div className="chart-container"><EmptyState title="No values to plot" description={'No usable ' + title.toLowerCase() + ' figures in this period.'}/></div>}
    <div className="chart-foot"><span><i className="amber-dot"/> Suspected figure</span><span>Gaps = unavailable · Select a point for details</span></div>
  </article>
}
const pageSize = 12
export default function FinancialOverview({ company, open }: { company: ProcessedCompany; open: OpenDetail }) {
  const [unit, setUnit] = useState<DisplayUnit>('lakhs')
  const pages = Math.ceil(company.years.length / pageSize)
  // Latest window by default; previous/next navigates long FY histories.
  const [page, setPage] = useState(Math.max(0, pages - 1))
  const rows = useMemo(() => company.years.slice(page * pageSize, (page + 1) * pageSize), [company, page])
  return <section id="financials" className="content-section" aria-labelledby="financials-heading">
    <SectionTitle id="financials-heading" title="Financial performance" description="Figures from selected accounts, normalized to INR.">
      <label className="select-label">Display unit <select value={unit} onChange={e => setUnit(e.target.value as DisplayUnit)}><option value="lakhs">₹ lakh</option><option value="crores">₹ crore</option><option value="rupees">₹ INR</option></select></label>
    </SectionTitle>
    {!company.years.length ? <div className="panel"><EmptyState title="No financial years available" description="Upload a compatible filing dataset containing valid financial reporting years."/></div> :
      <>
        {pages > 1 && <div className="panel range-panel"><span>FY {fyLabel(rows[0].year.label)} to {fyLabel(rows.at(-1)!.year.label)}</span><Pagination page={page} pages={pages} onChange={setPage} label="Period"/></div>}
        <div className="chart-grid"><TrendChart rows={rows} field="revenue" unit={unit} open={open}/><TrendChart rows={rows} field="reportedProfit" unit={unit} open={open}/></div>
        <div className="panel table-panel">
          <div className="table-heading"><div><h3>Year-by-year accounts</h3><p>Amounts in {UNITS[unit].label}. Select a year to inspect formulas and source records.</p></div><span className="small muted">{rows.length} reporting years</span></div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Financial accounts table, scroll horizontally when needed">
            <table><thead><tr><th>Financial year</th><th>Revenue</th><th>Reported profit</th><th>Revenue YoY</th><th>Reported profit YoY</th><th>Profit margin</th><th>Source</th></tr></thead>
            <tbody>{rows.map(row => {
              const warn = [...new Set([ ...row.revenue.warningIds, ...row.reportedProfit.warningIds, ...row.revenueGrowth.warningIds, ...row.reportedProfitGrowth.warningIds, ...row.profitMargin.warningIds ])]
              return <tr key={row.year.label} className={warn.length ? 'warn-row' : row.status !== 'reported' ? 'missing-row' : ''}>
                <td><button type="button" className="text-button year-button" onClick={() => open({type:'financial',row})}>{fyLabel(row.year.label)} <span aria-hidden="true">↗</span></button>{row.status !== 'reported' && <StatusPill status={row.status}/>}</td>
                <td className="number">{scaledAmount(row.revenue.value,unit)}{row.revenue.warningIds.length > 0 && <span className="warning-star" aria-label="Suspected anomaly">*</span>}</td>
                <td className="number">{scaledAmount(row.reportedProfit.value,unit)}{row.reportedProfit.warningIds.length > 0 && <span className="warning-star" aria-label="Suspected anomaly">*</span>}</td>
                <td className={row.revenueGrowth.warningIds.length ? 'caution-text number' : 'number'}>{percent(row.revenueGrowth.value,true)}{row.revenueGrowth.warningIds.length > 0 && '*'}</td>
                <td className="number">{row.reportedProfitGrowth.status === 'transition' ? <span className="transition-label">{row.reportedProfitGrowth.reason}</span> : <span className={row.reportedProfitGrowth.warningIds.length ? 'caution-text' : ''}>{percent(row.reportedProfitGrowth.value,true)}{row.reportedProfitGrowth.warningIds.length > 0 && '*'}</span>}</td>
                <td className="number">{percent(row.profitMargin.value)}{row.profitMargin.warningIds.length > 0 && <span className="warning-star">*</span>}</td>
                <td>{row.selected ? <button type="button" className="text-button source-id" onClick={() => open({type:'source',index:row.selected!.index})}>{row.selected.id ?? 'Record'}</button> : <span className="muted">—</span>}{warn.length > 0 && <WarningLink ids={warn} open={open} text="Review"/>}</td>
              </tr>
            })}</tbody></table>
          </div>
          <div className="table-note"><span className="warning-star">*</span> As reported; anomaly-affected. A dash means unavailable, not zero. Profit/loss transitions are described without misleading percentages.</div>
        </div>
      </>}
  </section>
}
