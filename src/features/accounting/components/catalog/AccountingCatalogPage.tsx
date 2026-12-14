import { useState } from 'react'
import { Button, Chip, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useCan } from '@/features/identity'
import { useAccountingCatalog } from '../../hooks/useAccountingCatalog'
import type { AccountingCatalogFilters, AccountingCatalogItem, AccountingCatalogKind } from '../../types/catalog'
import { AccountingPagination } from '../AccountingPagination'
import { AccountingCatalogDialog } from './AccountingCatalogDialog'
import { formatAmount } from '../../utils/accounting-format'
import { Link } from '@tanstack/react-router'

export function AccountingCatalogPage() {
  const { can } = useCan()
  const [filters, setFilters] = useState<AccountingCatalogFilters>({ page: 1, pageSize: 25, kind: 'product' })
  const [dialog, setDialog] = useState<{ item?: AccountingCatalogItem } | null>(null)
  const query = useAccountingCatalog(filters)
  const kind = filters.kind as AccountingCatalogKind
  return <Stack spacing={2.5}>
    <Button component={Link} to="/contabilidad" variant="outlined" sx={{ alignSelf: 'flex-start' }}>Volver a contabilidad</Button>
    <Typography variant="h1">Configuración · Catálogos contables</Typography>
    <Typography color="text.secondary">Productos, servicios y conceptos de gastos con sus precios. Cambiar un precio conserva los movimientos ya registrados.</Typography>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <TextField select label="Catálogo" value={kind} onChange={(event) => setFilters({ ...filters, kind: event.target.value as AccountingCatalogKind, page: 1 })} sx={{ minWidth: 200 }}>
        <MenuItem value="product">Productos</MenuItem><MenuItem value="service">Servicios</MenuItem><MenuItem value="expense">Gastos</MenuItem>
      </TextField>
      <TextField label="Buscar concepto" value={filters.q ?? ''} onChange={(event) => setFilters({ ...filters, q: event.target.value, page: 1 })} sx={{ flex: 1 }} />
      {can('contabilidad:create') && <Button variant="contained" onClick={() => setDialog({})}>Crear concepto</Button>}
    </Stack>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.items.length ? <EmptyState message="Sin conceptos en este catálogo." /> : <TableContainer component={Paper} variant="outlined"><Table size="small" sx={{ minWidth: 520 }}>
        <TableHead><TableRow>{['Nombre', 'Monto unitario (USD)', 'Estado', 'Acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{query.data.items.map((item) => <TableRow key={item.id}>
          <TableCell>{item.name}</TableCell><TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatAmount(item.unitAmount)}</TableCell>
          <TableCell><Chip size="small" label={item.active ? 'Activo' : 'Inactivo'} variant="outlined" /></TableCell>
          <TableCell>{can('contabilidad:update') && <Button onClick={() => setDialog({ item })}>Editar</Button>}</TableCell>
        </TableRow>)}</TableBody>
      </Table></TableContainer>}
      <AccountingPagination page={filters.page} pageSize={filters.pageSize} total={query.data?.total ?? 0} label="Conceptos por página" onChange={(pagination) => setFilters({ ...filters, ...pagination })} />
    </QueryBoundary>
    {dialog && <AccountingCatalogDialog key={dialog.item?.id ?? kind} item={dialog.item} kind={kind} onClose={() => setDialog(null)} />}
  </Stack>
}
