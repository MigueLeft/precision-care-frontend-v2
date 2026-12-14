export type AccountingCatalogKind = 'product' | 'service' | 'expense'
export interface AccountingCatalogItem { id: number; name: string; kind: AccountingCatalogKind; unitAmount: number; active: boolean }
export interface AccountingCatalogList { items: AccountingCatalogItem[]; total: number; page: number; pageSize: number }
export type AccountingCatalogPayload = { name: string; kind: AccountingCatalogKind; unitAmount: number; active: boolean }
export type AccountingCatalogFilters = { page: number; pageSize: number; q?: string; kind?: AccountingCatalogKind | 'income'; active?: boolean }
export type SaleItem = { catalogItemId: number; quantity: number; unitAmount: number }
export type CheckoutItem = SaleItem & { name: string }
export type AccountingEntryPayload = SaleItem & { entryDate: string; paymentMethodId: number; paymentReference: string }
export interface AccountingEntry {
  id: number; catalogItemId: number; kind: AccountingCatalogKind; name: string; quantity: number; unitAmount: number; amount: number
  entryDate: string; paymentMethodName: string; paymentReference: string; appointmentId: number | null; accountingEventId: number | null
  voidedAt: string | null; voidReason: string | null
}
export interface AccountingEntriesList { entries: AccountingEntry[]; total: number; page: number; pageSize: number }
export type AccountingEntryFilters = { page: number; pageSize: number; q?: string; kind: 'income' | 'expense' | 'all'; status: 'all' | 'posted' | 'voided'; from?: string; to?: string }
export const ACCOUNTING_KIND_LABELS: Record<AccountingCatalogKind, string> = { product: 'Producto', service: 'Servicio', expense: 'Gasto' }
