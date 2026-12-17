export interface AccountingAppointment {
  additionalAmount: number
  collectedUsd: number
  balanceUsd: number | null
  id: number
  startAtUtc: string
  status: string
  patientName: string
  specialistId: number | null
  specialistName: string | null
  basePrice: number | null
  discountPercent: number
  total: number | null
  paidAt: string | null
  paymentDate: string | null
  paidAmount: number | null
  paymentReference: string | null
  paymentMethodName: string | null
  paymentMethodColor: string | null
  paidSpecialistName: string | null
}
export interface AccountingList {
  appointments: AccountingAppointment[]
  total: number
  page: number
  pageSize: number
}
export interface AccountingGroup {
  id: number | null
  name: string
  amount: number
  count: number
  color?: string
}
export interface AccountingReport {
  catalogIncome: number
  expenses: number
  netIncome: number
  expenseCount: number
  income: number
  paidCount: number
  discounts: number
  specialists: AccountingGroup[]
  methods: AccountingGroup[]
  receivables: { amount: number; count: number; unpricedCount: number }
}
export type AccountingFilters = { page: number; pageSize: number; status: 'all' | 'paid' | 'unpaid'; q?: string; from?: string; to?: string }
export type PricingPayload = { basePrice: number; discountPercent: number }
export type PaymentPayload = PricingPayload & { paymentMethodId: number; paymentDate: string; paymentReference: string; items?: import('./catalog').SaleItem[] }

export interface AccountingTransaction {
  additionalAmount: number
  id: number
  appointmentId: number
  appointmentDate: string | null
  paymentDate: string
  registeredAt: string
  status: 'paid' | 'voided'
  voidReason: string | null
  patientName: string
  specialistName: string | null
  basePrice: number
  discountPercent: number
  amount: number
  paymentReference: string | null
  paymentMethodName: string | null
  paymentMethodColor: string | null
}
export interface AccountingTransactionsList {
  transactions: AccountingTransaction[]
  total: number
  page: number
  pageSize: number
}
export type AccountingTransactionFilters = {
  q?: string
  page: number
  pageSize: number
  status: 'all' | 'paid' | 'voided'
  from: string
  to: string
}
