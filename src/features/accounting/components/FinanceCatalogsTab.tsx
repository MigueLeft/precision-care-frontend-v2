import { useState } from 'react'
import { Button, Chip, Paper, Stack, Tab, Tabs, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useCan } from '@/features/identity'
import { useFinanceCatalogs } from '../hooks/useFinance'
import type { FinanceCatalog, FinanceCatalogKind } from '../types/finance'
import { formatAmount } from '../utils/accounting-format'
import { FinanceCatalogForm } from './FinanceCatalogForm'

const tabs: { kind: FinanceCatalogKind; label: string }[] = [
  { kind: 'product', label: 'Productos' }, { kind: 'service', label: 'Servicios' },
  { kind: 'fixed_expense', label: 'Gastos fijos' }, { kind: 'exchange_rate', label: 'Tasas por fecha' },
]
export function FinanceCatalogsTab() {
  const [tab, setTab] = useState(0)
  const [editing, setEditing] = useState<FinanceCatalog | 'new' | null>(null)
  const query = useFinanceCatalogs('catalogs')
  const { can } = useCan()
  const kind = tabs[tab].kind
  const items = query.data?.filter((item) => item.kind === kind) ?? []
  return <Stack spacing={2}>
    <Typography variant="h2">Catálogos de contabilidad</Typography>
    <Tabs value={tab} onChange={(_, v: number) => setTab(v)} variant="scrollable" scrollButtons="auto">{tabs.map((item) => <Tab key={item.kind} label={item.label} />)}</Tabs>
    <Typography color="text.secondary">Los cambios del catálogo se aplican a nuevos registros. Los movimientos conservan los valores utilizados.</Typography>
    {can('catalogos:create') && <Button variant="contained" size="small" sx={{ alignSelf: 'flex-start', height: 40, minHeight: 40, maxHeight: 40, px: 2, flexShrink: 0 }} onClick={() => setEditing('new')}>Crear concepto</Button>}
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!items.length && <EmptyState message="Todavía no hay conceptos en este catálogo." />}
      {items.map((item) => <Paper key={item.id} variant="outlined" sx={{ p: 2 }}><Stack spacing={1} direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' } }}>
        <Typography sx={{ flex: 1, fontWeight: 600 }}>{item.name}{item.effectiveDate ? ` · ${item.effectiveDate}` : ''}</Typography>
        <Typography>{formatAmount(item.amount)} {kind === 'exchange_rate' ? 'Bs/USD' : 'USD'}</Typography>
        <Chip size="small" label={item.active ? 'Activo' : 'Inactivo'} />
        {can('catalogos:update') && <Button onClick={() => setEditing(item)}>Editar</Button>}
      </Stack></Paper>)}
    </QueryBoundary>
    {editing && <FinanceCatalogForm kind={kind} item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
  </Stack>
}
