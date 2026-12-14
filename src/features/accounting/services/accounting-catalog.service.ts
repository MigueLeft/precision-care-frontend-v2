import { api } from '@/utils/api'
import type { AccountingCatalogFilters, AccountingCatalogItem, AccountingCatalogList, AccountingCatalogPayload, AccountingEntriesList, AccountingEntryFilters, AccountingEntryPayload } from '../types/catalog'

export async function fetchAccountingCatalog(params: AccountingCatalogFilters) { return (await api.get<AccountingCatalogList>('/accounting/catalog-items', { params })).data }
export async function saveAccountingCatalog({ id, payload }: { id?: number; payload: AccountingCatalogPayload }) {
  return id ? (await api.patch<{ item: AccountingCatalogItem }>(`/accounting/catalog-items/${id}`, { name: payload.name, unitAmount: payload.unitAmount, active: payload.active })).data.item
    : (await api.post<{ item: AccountingCatalogItem }>('/accounting/catalog-items', payload)).data.item
}
export async function fetchAccountingEntries(filters: AccountingEntryFilters) { return (await api.get<AccountingEntriesList>('/accounting/entries', { params: { ...filters, from: filters.from || undefined, to: filters.to || undefined } })).data }
export async function createAccountingEntry(payload: AccountingEntryPayload) { return (await api.post<{ entry: { id: number } }>('/accounting/entries', payload)).data.entry }
export async function voidAccountingEntry({ id, reason }: { id: number; reason: string }) { return (await api.post<{ entry: { id: number } }>(`/accounting/entries/${id}/void`, { reason })).data.entry }
