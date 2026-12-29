import type { SourceRef } from './filing'
export interface EvidenceEntry {
  text: string
  sources: SourceRef[]
  warningIds?: string[]
}
export interface CompanyFact {
  label: string
  value: string
  context?: string
  sources: SourceRef[]
}
export interface TimelineEvent {
  key: number
  date: string
  title: string
  description: string
  category: 'finance' | 'ownership' | 'leadership' | 'capital' | 'other'
  sources: SourceRef[]
  warningIds: string[]
}
export interface TimelineYear {
  year: string
  events: TimelineEvent[]
}
