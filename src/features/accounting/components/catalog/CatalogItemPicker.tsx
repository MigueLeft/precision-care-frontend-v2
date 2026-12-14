import { useState } from 'react'
import { Alert, Autocomplete, Button, Stack, TextField } from '@mui/material'
import { useAccountingCatalog } from '../../hooks/useAccountingCatalog'
import type { AccountingCatalogItem, AccountingCatalogKind } from '../../types/catalog'
import { ACCOUNTING_KIND_LABELS } from '../../types/catalog'
import { formatAmount } from '../../utils/accounting-format'

type Props = { kind: AccountingCatalogKind | 'income'; value: AccountingCatalogItem | null; onChange: (item: AccountingCatalogItem | null) => void; disabled?: boolean; error?: string }

export function CatalogItemPicker({ kind, value, onChange, disabled, error }: Props) {
  const [search, setSearch] = useState('')
  const query = useAccountingCatalog({ kind, active: true, page: 1, pageSize: 100, q: search })
  return <Stack spacing={1}>
    {query.isError && <Alert severity="error" action={<Button onClick={() => void query.refetch()}>Reintentar</Button>}>No se pudo cargar el catálogo.</Alert>}
    <Autocomplete options={query.data?.items ?? []} value={value} onChange={(_, item) => onChange(item)} disabled={disabled || query.isError}
      onInputChange={(_, text, reason) => { if (reason === 'input' || reason === 'clear') setSearch(text) }}
      filterOptions={(options) => options} loading={query.isLoading} isOptionEqualToValue={(option, selected) => option.id === selected.id}
      getOptionLabel={(item) => `${item.name} · ${ACCOUNTING_KIND_LABELS[item.kind]} · ${formatAmount(item.unitAmount)} USD`}
      noOptionsText="Sin conceptos activos. Crea uno en Configuración."
      renderInput={(params) => <TextField {...params} label={kind === 'expense' ? 'Concepto de gasto' : 'Producto o servicio'} error={!!error} helperText={error ?? 'Busca por nombre. Los precios se toman del catálogo.'} />} />
  </Stack>
}
