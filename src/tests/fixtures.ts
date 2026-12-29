export const accounts = (id: string, financial_year: string, fields: Record<string, unknown> = {}) => ({
  id, form: 'Accounts', filed: '2024-10-01', financial_year, unit: 'lakhs',
  revenue: 100, profit: 10, ...fields,
})
export const dataset = (...filings: unknown[]) => ({ company: 'Independent Test Company', filings })
