import type { DataIssue, FinancialYear, NormalizedRecord, SourceRef } from './filing'

export type MetricStatus = 'available' | 'unavailable' | 'transition'
export interface Metric {
  value: number | null
  status: MetricStatus
  reason: string | null
  /** Formula is an auditable label; inputs contain the actual normalized operands. */
  formula: string
  inputs: Record<string, number | null>
  sources: SourceRef[]
  warningIds: string[]
}

export type YearStatus = 'reported' | 'missing' | 'conflict' | 'unusable'
export interface FinancialRow {
  year: FinancialYear
  status: YearStatus
  selected: SourceRef | null
  candidates: SourceRef[]
  decision: string
  revenue: Metric
  reportedProfit: Metric
  revenueGrowth: Metric
  reportedProfitGrowth: Metric
  profitMargin: Metric
}

export interface EngineOptions {
  /** A ratio >= threshold, or <= its reciprocal, is a warning (positive values only). */
  revenueChangeFactor?: number
  /** Maximum absolute difference between adjacent profit margins, in percentage points. */
  marginSimilarityPoints?: number
}

export interface ProcessedCompany {
  status: 'ok' | 'empty' | 'error'
  company: string | null
  note: string | null
  /** Original input; never modified by the engine. */
  raw: unknown
  records: NormalizedRecord[]
  years: FinancialRow[]
  issues: DataIssue[]
  options: Required<EngineOptions>
}
