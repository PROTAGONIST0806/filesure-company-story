import { z } from 'zod'
import type { AddIssue, SourceRef } from '../types/filing'

const rootSchema = z.object({ filings: z.array(z.unknown()) }).passthrough()
export const objectSchema = z.record(z.string(), z.unknown())
export const textSchema = z.string().trim().min(1)
export const numberSchema = z.number().finite()
const knownForms = new Set([
  'accounts', 'annual return', 'incorporation', 'share allotment',
  'loan registered', 'loan repaid', 'director joined', 'director left',
])

export function validateRoot(input: unknown, add: AddIssue) {
  const result = rootSchema.safeParse(input)
  if (!result.success) {
    for (const issue of result.error.issues) {
      add({ code: 'invalid_dataset', classification: 'confirmed', message: issue.message,
        handling: 'Provide a JSON object with a filings array.', sources: [], years: [],
        path: issue.path.join('.') || '$' })
    }
    return null
  }
  const { company, note, filings } = result.data
  const parsedCompany = textSchema.safeParse(company)
  if (!parsedCompany.success) add({
    code: 'missing_company', classification: 'information', message: 'Company name is unavailable.',
    handling: 'Display an unknown company name; do not infer one.', sources: [], years: [], path: 'company',
  })
  const parsedNote = textSchema.safeParse(note)
  if (note != null && !parsedNote.success) add({
    code: 'invalid_note', classification: 'confirmed', message: 'Dataset note is not valid text.',
    handling: 'Retain the original note without displaying it as text.', sources: [], years: [], path: 'note',
  })
  return { company: parsedCompany.success ? parsedCompany.data : null,
    note: parsedNote.success ? parsedNote.data : null, filings }
}

export function validateRecordFields(raw: Record<string, unknown>, source: SourceRef,
  form: string | null, add: AddIssue) {
  const warn = (field: string, message: string) => add({
    code: 'invalid_field', classification: 'confirmed', message,
    handling: 'Keep the raw field; treat it as unavailable in derived data.',
    sources: [source], years: [], path: 'filings.' + source.index + '.' + field,
    details: { rawValue: raw[field] },
  })
  if (!source.id) warn('id', 'Filing ID is missing or invalid.')
  if (!form) warn('form', 'Filing form is missing or invalid.')
  if (form && !knownForms.has(form)) add({
    code: 'unknown_form', classification: 'information', message: 'Unsupported filing form: ' + form,
    handling: 'Preserve the record for a generic filing view.', sources: [source], years: [],
  })
  if (raw.note != null && !textSchema.safeParse(raw.note).success) warn('note', 'Filing note is not valid text.')
  // Form-specific fields from the supplied schema; unknown fields are retained.
  const nonnegative = z.number().finite().nonnegative().max(Number.MAX_SAFE_INTEGER)
  const count = nonnegative.int()
  const check = (key: string, schema: z.ZodType) => {
    if (!schema.safeParse(raw[key]).success) warn(key, 'Missing or invalid ' + key + '.')
  }
  switch (form) {
    case 'incorporation':
      check('capital_inr', nonnegative)
      check('directors', z.array(textSchema))
      break
    case 'annual return': check('shareholders', count); break
    case 'share allotment': check('shares', count); check('raised_inr', nonnegative); break
    case 'loan registered':
    case 'loan repaid': check('lender', textSchema); check('amount_inr', nonnegative); break
    case 'director joined':
    case 'director left': check('name', textSchema); break
  }
}
