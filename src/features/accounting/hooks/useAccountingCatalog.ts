import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/utils/toast'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import { accountingKeys } from './useAccounting'
import { createAccountingEntry, fetchAccountingCatalog, fetchAccountingEntries, saveAccountingCatalog, voidAccountingEntry } from '../services/accounting-catalog.service'
import type { AccountingCatalogFilters, AccountingEntryFilters } from '../types/catalog'

export function useAccountingCatalog(filters: AccountingCatalogFilters) { return useQuery({ queryKey: [...accountingKeys.all, 'catalog', filters], queryFn: () => fetchAccountingCatalog(filters) }) }
export function useAccountingEntries(filters: AccountingEntryFilters, enabled = true) { return useQuery({ queryKey: [...accountingKeys.all, 'entries', filters], queryFn: () => fetchAccountingEntries(filters), enabled }) }
function useLedgerMutation<T>(mutationFn: (payload: T) => Promise<unknown>, message: string, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => { void client.invalidateQueries({ queryKey: accountingKeys.all }); toast.success(message); onSuccess() },
    onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo guardar el movimiento contable.')) })
}
export function useSaveAccountingCatalog(onSuccess: () => void) { return useLedgerMutation(saveAccountingCatalog, 'Concepto del catálogo guardado', onSuccess) }
export function useCreateAccountingEntry(onSuccess: () => void) { return useLedgerMutation(createAccountingEntry, 'Movimiento contable registrado', onSuccess) }
export function useVoidAccountingEntry(onSuccess: () => void) { return useLedgerMutation(voidAccountingEntry, 'Movimiento anulado; el historial se conserva', onSuccess) }
