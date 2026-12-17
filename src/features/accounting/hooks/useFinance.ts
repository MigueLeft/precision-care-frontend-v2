import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/utils/toast'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import { fetchFinanceCatalogs, fetchFinanceCharges, fetchFinanceHistory, fetchFinancePayments, fetchFinanceReport } from '../services/finance.service'
import type { FinanceFilters } from '../types/finance'

export function useFinanceCatalogs(scope: 'accounting' | 'catalogs' = 'accounting') { return useQuery({ queryKey: ['accounting', 'finance-catalogs', scope], queryFn: () => fetchFinanceCatalogs(scope) }) }
export function useFinanceCharges(filters: FinanceFilters) { return useQuery({ queryKey: ['accounting', 'charges', filters], queryFn: () => fetchFinanceCharges(filters) }) }
export function useFinancePayments(filters: FinanceFilters) { return useQuery({ queryKey: ['accounting', 'ledger-payments', filters], queryFn: () => fetchFinancePayments(filters) }) }
export function useFinanceReport(filters: FinanceFilters, enabled: boolean) { return useQuery({ queryKey: ['accounting', 'ledger-report', filters], queryFn: () => fetchFinanceReport(filters), enabled }) }
export function useFinanceHistory(id: number) { return useQuery({ queryKey: ['accounting', 'history', id], queryFn: () => fetchFinanceHistory(id) }) }
export function useFinanceMutation<T>(mutationFn: (payload: T) => Promise<unknown>, message: string, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => {
    void client.invalidateQueries({ queryKey: ['accounting'] })
    void client.invalidateQueries({ queryKey: ['appointments'] })
    toast.success(message)
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo guardar el movimiento.')) })
}
