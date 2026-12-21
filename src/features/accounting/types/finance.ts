export type FinanceCatalogKind = 'product' | 'service' | 'fixed_expense' | 'exchange_rate'
export interface FinanceCatalog {
  id: number
  kind: FinanceCatalogKind
  name: string
  amount: number
  effectiveDate: string | null
  active: boolean
}
export type FinanceCatalogPayload = Omit<FinanceCatalog, 'id'>
export interface FinanceCharge {
  id: number
  appointmentId: number | null
  concept: string
  patientName: string | null
  totalUsd: number | null
  collectedUsd: number
  balanceUsd: number | null
  version: number
}
export interface FinancePaymentPayload {
  chargeId: number | null
  expenseCatalogId?: number | null
  concept: string
  usdAmount: number
  bsAmount: number
  rate: number | null
  rateCatalogId?: number | null
  paymentReference?: string
  paymentMethodId?: number | null
  usdPaymentMethodId?: number | null
  bsPaymentMethodId?: number | null
  paymentDate: string
}
export interface FinancePayment extends FinancePaymentPayload {
  id: number
  creditedUsd: number
  paymentMethodName: string | null
  usdPaymentMethodName?: string | null
  bsPaymentMethodName?: string | null
  settlementMode?: 'partial' | 'full' | null
  version: number
  voided: boolean
  kind: 'expense' | 'appointment' | 'sale'
}
export interface FinanceRevision {
  id: number
  reason: string
  before: Record<string, unknown>
  after: Record<string, unknown>
  createdAt: string
  actorId: number
}
export interface FinanceSummary {
  kind: FinancePayment['kind']
  usdAmount: number
  bsAmount: number
  equivalentUsd: number
  count: number
}
export type FinanceFilters = { page: number; pageSize: number; from?: string; to?: string; voided?: 'true' | 'false' }
export interface FinanceReport {
  items: FinanceSummary[]
  methods: { id: number; name: string; amount: number; count: number }[]
  specialists: { id: number; name: string; amount: number; count: number }[]
  receivables: { amount: number; count: number; unpricedCount: number }
}
export interface FinanceList<T> { items: T[]; total: number; page: number; pageSize: number }

export interface FinanceChargeItem {
  id: number
  catalogId: number
  name: string
  kind: 'product' | 'service'
  quantity: number
  unitPriceUsd: number
}
export interface FinanceCheckoutContext {
  payable: boolean
  chargeId: number | null
  appointmentId: number | null
  version: number | null
  concept: string
  baseTotalUsd: number | null
  totalUsd: number | null
  collectedUsd: number
  balanceUsd: number | null
  items: FinanceChargeItem[]
}
export interface FinanceCheckoutPayload extends FinancePaymentPayload {
  appointmentId: number | null
  version: number | null
  expectedBalance: number
  idempotencyKey: string
  settlementMode: 'partial' | 'full'
  items: { catalogId: number; quantity: number; unitPriceUsd: number }[]
}

export interface FinanceReceipt {
  id: number
  paymentDate: string
  usdAmount: number
  bsAmount: number
  rate: number | null
  creditedUsd: number
  paymentMethodName: string | null
  paymentReference: string | null
  voided: boolean
  version: number
}
export interface FinancePaymentContext {
  chargeId: number | null
  totalUsd: number | null
  collectedUsd: number
  balanceUsd: number | null
  payable: boolean
  payments: FinanceReceipt[]
  paymentCount: number
  page: number
  pageSize: number
}
