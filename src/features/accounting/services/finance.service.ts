import { api } from '@/utils/api'
import type { FinanceCatalog, FinanceCatalogPayload, FinanceCharge, FinanceFilters, FinanceList, FinancePayment, FinancePaymentContext, FinancePaymentPayload, FinanceRevision, FinanceReport, FinanceCheckoutContext, FinanceCheckoutPayload } from '../types/finance'

const url = '/accounting/ledger'
export async function fetchPaymentContext(scope: 'appointments' | 'charges', id: number, page: number) {
  return (await api.get<FinancePaymentContext>(`${url}/${scope}/${id}/payment-context`, { params: { page, pageSize: 5 } })).data
}
export async function fetchFinanceCatalogs(scope: 'accounting' | 'catalogs' = 'accounting') { return (await api.get<{ items: FinanceCatalog[] }>(scope === 'catalogs' ? '/catalogs/finance' : `${url}/catalogs`)).data.items }
export async function saveFinanceCatalog(id: number | undefined, payload: FinanceCatalogPayload) {
  return id === undefined ? api.post(`${url}/catalogs`, payload) : api.patch(`${url}/catalogs/${id}`, payload)
}
export async function fetchFinanceCharges(params: FinanceFilters) { return (await api.get<FinanceList<FinanceCharge>>(`${url}/charges`, { params })).data }
export async function createFinanceSale(payload: { catalogId: number; totalUsd: number }) { return (await api.post<{ id: number }>(`${url}/sales`, payload)).data }
export async function prepareAppointmentCharge(id: number) { return (await api.post<{ id: number }>(`${url}/appointments/${id}/charge`)).data }
export async function fetchFinancePayments(params: FinanceFilters) { return (await api.get<FinanceList<FinancePayment>>(`${url}/payments`, { params })).data }
export async function saveFinancePayment(payload: FinancePaymentPayload, editing?: { id: number; version: number; reason: string }) {
  return editing ? api.patch(`${url}/payments/${editing.id}`, { ...payload, version: editing.version, reason: editing.reason }) : api.post(`${url}/payments`, payload)
}
export async function fetchFinanceHistory(id: number) { return (await api.get<{ items: FinanceRevision[] }>(`${url}/payments/${id}/history`)).data.items }
export async function voidFinancePayment(id: number, payload: { version: number; reason: string }) { return api.delete(`${url}/payments/${id}`, { data: payload }) }
export async function fetchFinanceReport(params: FinanceFilters) { return (await api.get<FinanceReport>(`${url}/report`, { params })).data }

export async function fetchFinanceCheckout(params: { chargeId?: number; appointmentId?: number }) {
  return (await api.get<FinanceCheckoutContext>(`${url}/checkout`, { params })).data
}
export async function confirmFinanceCheckout(payload: FinanceCheckoutPayload) {
  return (await api.post<{ id: number }>(`${url}/checkout`, payload)).data
}
