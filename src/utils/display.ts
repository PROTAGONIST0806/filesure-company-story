export type DisplayUnit = 'lakhs' | 'crores' | 'rupees'
export const UNITS: Record<DisplayUnit, { label: string; short: string; divisor: number }> = {
  lakhs: { label: '₹ lakh', short: 'L', divisor: 100_000 },
  crores: { label: '₹ crore', short: 'Cr', divisor: 10_000_000 },
  rupees: { label: '₹ INR', short: '', divisor: 1 },
}
const two = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const flexible = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 4 })
export function scaledAmount(value: number | null, unit: DisplayUnit = 'lakhs'): string {
  if (value === null) return '—'
  const scaled = value / UNITS[unit].divisor
  if (scaled !== 0 && Math.abs(scaled) < 0.0001) return scaled.toExponential(2)
  return Math.abs(scaled) < 0.01 && scaled !== 0 ? flexible.format(scaled) : two.format(scaled)
}
export function money(value: number | null): string {
  if (value === null) return 'Unavailable'
  const unit = Math.abs(value) >= 10_000_000 ? 'crores' : Math.abs(value) >= 100_000 ? 'lakhs' : 'rupees'
  const formatted = unit === 'crores'
    ? new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format(Math.abs(value) / UNITS.crores.divisor)
    : scaledAmount(Math.abs(value), unit)
  return (value < 0 ? '−' : '') + '₹' + formatted + (UNITS[unit].short ? ' ' + UNITS[unit].short : '')
}
export function percent(value: number | null, signed = false): string {
  if (value === null) return '—'
  return (signed && value > 0 ? '+' : '') + two.format(value) + '%'
}
export function dateLabel(date: string | null): string {
  if (!date) return 'Date unavailable'
  const [year, month, day] = date.split('-')
  const monthName = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(month) - 1]
  return Number(day) + ' ' + monthName + ' ' + year
}
export const fyLabel = (year: string) => year.replace('-', '–')
export function formLabel(form: string | null): string {
  return form ? form.charAt(0).toUpperCase() + form.slice(1) : 'Unknown form'
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
export function safeText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}
export function safeAmount(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER ? value : null
}
export function safeCount(value: unknown): number | null {
  const n = safeAmount(value)
  return n !== null && Number.isInteger(n) ? n : null
}
