/** Index is zero-based in the unchanged source filings array. */
export interface SourceRef {
  index: number
  id: string | null
}

export interface FinancialYear {
  start: number
  label: string
}

export type Disposition =
  | 'available' | 'selected' | 'duplicate' | 'superseded' | 'conflict' | 'invalid'

export interface NormalizedRecord {
  source: SourceRef
  raw: unknown
  form: string | null
  filed: string | null
  financialYear: FinancialYear | null
  unit: Unit | null
  revenueINR: number | null
  reportedProfitINR: number | null
  revised: boolean
  disposition: Disposition
  decision: string
  /** Other source records relevant to the disposition. */
  related: SourceRef[]
}

export type Unit = 'rupees' | 'lakhs' | 'crores'
export type Classification = 'confirmed' | 'suspected' | 'information'
export interface DataIssue {
  id: string
  code: string
  classification: Classification
  message: string
  handling: string
  sources: SourceRef[]
  years: string[]
  /** Zero-based field path in source JSON, when applicable. */
  path?: string
  details?: Record<string, unknown>
}

export type IssueInput = Omit<DataIssue, 'id'>
export type AddIssue = (issue: IssueInput) => string
