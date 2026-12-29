import type { AddIssue, FinancialYear, NormalizedRecord, Unit } from '../types/filing'
import { numberSchema, objectSchema, textSchema, validateRecordFields } from './validate'

export const UNIT_MULTIPLIERS: Record<Unit, number> = {
  rupees: 1, lakhs: 100_000, crores: 10_000_000,
}

/** Only ISO YYYY-MM-DD and explicitly day-first DD/MM/YYYY are supported. */
export function normalizeDate(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim())
  if (!iso && !dmy) return null
  const [y, m, d] = iso ? iso.slice(1) : [dmy![3], dmy![2], dmy![1]]
  const year = Number(y), month = Number(m), day = Number(d)
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]) return null
  return y + '-' + m + '-' + d
}

export function yearFromStart(start: number): FinancialYear {
  return { start, label: String(start).padStart(4, '0') + '-' + String((start + 1) % 100).padStart(2, '0') }
}

/** Do not infer FY from the filing date. */
export function normalizeFinancialYear(value: unknown): FinancialYear | null {
  if (typeof value !== 'string') return null
  const match = /^(\d{4})\s*[-–]\s*(\d{2}|\d{4})$/.exec(value.trim())
  if (!match) return null
  const start = Number(match[1]), end = Number(match[2])
  if (start < 1 || start >= 9999 || end !== (match[2].length === 2 ? (start + 1) % 100 : start + 1)) return null
  return yearFromStart(start)
}

export function normalizeUnit(value: unknown): Unit | null {
  if (typeof value !== 'string') return null
  const unit = value.trim().toLowerCase()
  return Object.hasOwn(UNIT_MULTIPLIERS, unit) ? unit as Unit : null
}

export function normalizeMoney(value: unknown, unit: Unit | null): number | null {
  if (!numberSchema.safeParse(value).success || !unit) return null
  // All supported multipliers are powers of ten. Shift the decimal exponent
  // instead of multiplying binary floats (1124.6 * 100000 can produce
  // 112459999.99999999). This does not round reported decimal places.
  const [mantissa, exponent = '0'] = String(value).split('e')
  const shift = Math.log10(UNIT_MULTIPLIERS[unit])
  const result = Number(mantissa + 'e' + (Number(exponent) + shift))
  return Number.isFinite(result) && Math.abs(result) <= Number.MAX_SAFE_INTEGER ? result : null
}

export function normalizeRecord(raw: unknown, index: number, add: AddIssue): NormalizedRecord {
  const object = objectSchema.safeParse(raw)
  const record = object.success ? object.data : {}
  const parsedId = textSchema.safeParse(record.id)
  const parsedForm = textSchema.safeParse(record.form)
  const source = { index, id: parsedId.success ? parsedId.data : null }
  const form = parsedForm.success ? parsedForm.data.toLowerCase() : null
  const filed = normalizeDate(record.filed)
  const financialYear = normalizeFinancialYear(record.financial_year)
  const isAccounts = form === 'accounts'
  const unit = isAccounts ? normalizeUnit(record.unit) : null
  const revenueINR = isAccounts ? normalizeMoney(record.revenue, unit) : null
  const reportedProfitINR = isAccounts ? normalizeMoney(record.profit, unit) : null
  const issue = (code: string, message: string, handling: string, field?: string,
    classification: 'confirmed' | 'information' | 'suspected' = 'confirmed') => add({
    code, message, handling, classification, sources: [source],
    years: financialYear ? [financialYear.label] : [],
    ...(field ? { path: 'filings.' + index + '.' + field, details: { rawValue: record[field] } } : {}),
  })
  if (!object.success) {
    issue('invalid_record', 'Filing is not a JSON object.', 'Preserve it; exclude it from derived calculations.')
  } else {
    validateRecordFields(record, source, form, add)
    if (!filed) issue('invalid_date', 'Filing date is missing or invalid.', 'Do not infer a date; omit from dated events and date-based revision decisions.', 'filed')
    else if (record.filed !== filed) issue('normalized_date', 'Filing date represented in a different format.', 'Use ISO date for comparison while retaining the raw date.', 'filed', 'information')
    if (!financialYear && (isAccounts || form === 'annual return' || record.financial_year != null)) {
      issue('invalid_financial_year', 'Financial year is missing or invalid.', 'Do not infer a reporting year from filing date.', 'financial_year')
    }
    if (isAccounts) {
      if (!unit) issue('unsupported_unit', 'Accounts unit is missing or unsupported.', 'Do not calculate monetary amounts with an unknown multiplier.', 'unit')
      for (const [field, normalized] of [['revenue', revenueINR], ['profit', reportedProfitINR]] as const) {
        if (record[field] == null) issue('missing_amount', field + ' is not provided.', 'Keep the amount unavailable, not zero.', field)
        else if (!numberSchema.safeParse(record[field]).success || (unit && normalized === null)) {
          issue('invalid_amount', field + ' is not a finite, safely representable number in INR.', 'Keep the amount unavailable.', field)
        }
      }
      if (revenueINR !== null && revenueINR < 0) issue('negative_revenue', 'Reported revenue is negative.', 'Retain the value and suppress ratios with negative revenue.', 'revenue', 'suspected')
    }
  }
  const revised = isAccounts && typeof record.note === 'string' &&
    /^(revised|revised accounts|revised filing)$/i.test(record.note.trim())
  const invalid = !object.success || !source.id || !form || (isAccounts && !financialYear)
  return {
    source, raw, form, filed, financialYear, unit, revenueINR, reportedProfitINR, revised,
    disposition: invalid ? 'invalid' : 'available',
    decision: invalid ? 'Missing valid filing identity or required reporting year.' : 'Available for processing.',
    related: [],
  }
}
