import { useState } from 'react'
import { Alert, Button, Chip, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useCan } from '@/features/identity'
import { useAccountingEntries } from '../hooks/useAccountingCatalog'
import type { AccountingEntry, AccountingEntryFilters } from '../types/catalog'
import { ACCOUNTING_KIND_LABELS } from '../types/catalog'
import { currentMonthRange, formatAmount, formatPaymentDate } from '../utils/accounting-format'
import { AccountingPagination } from './AccountingPagination'
import { AccountingEntryDialog } from './AccountingEntryDialog'
import { VoidEntryDialog } from './VoidEntryDialog'

export function AccountingEntries({ kind, voidedOnly = false }: { kind: 'income' | 'expense' | 'all'; voidedOnly?: boolean }) {
  const { can } = useCan()
  const [filters, setFilters] = useState<AccountingEntryFilters>({ page: 1, pageSize: 25, kind, status: voidedOnly ? 'voided' : 'posted', ...(voidedOnly ? { from: '', to: '' } : currentMonthRange()) })
  const [adding, setAdding] = useState(false)
  const [voiding, setVoiding] = useState<AccountingEntry | null>(null)
  const valid = !filters.from || !filters.to || filters.from <= filters.to
  const query = useAccountingEntries(filters, valid)
  const update = (patch: Partial<AccountingEntryFilters>) => setFilters({ ...filters, ...patch, page: 1 })
  return <Stack spacing={2}>
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} useFlexGap sx={{ flexWrap: 'wrap', alignItems: { md: 'center' } }}>
      <TextField label="Buscar concepto o referencia" value={filters.q ?? ''} onChange={(event) => update({ q: event.target.value })} />
      <TextField select disabled={voidedOnly} label="Estado" value={filters.status} onChange={(event) => update({ status: event.target.value as AccountingEntryFilters['status'] })} sx={{ minWidth: 150 }}><MenuItem value="posted">Vigentes</MenuItem><MenuItem value="voided">Anulados</MenuItem><MenuItem value="all">Todos</MenuItem></TextField>
      <TextField type="date" label="Desde" value={filters.from ?? ''} onChange={(event) => update({ from: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
      <TextField type="date" label="Hasta" value={filters.to ?? ''} onChange={(event) => update({ to: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
      {!voidedOnly && can('contabilidad:create') && <Button variant="contained" onClick={() => setAdding(true)}>Registrar {kind === 'expense' ? 'gasto' : 'venta'}</Button>}
    </Stack>
    <Typography color="text.secondary">{voidedOnly ? 'Ventas y gastos anulados. El motivo se conserva junto al movimiento original.' : kind === 'expense' ? 'Gastos realizados: se restan de los ingresos del mismo período.' : 'Ventas independientes y productos o servicios cobrados con una cita.'} Importes en USD.</Typography>
    {!valid ? <Alert severity="warning">Revisa el rango de fechas.</Alert> : <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.entries.length ? <EmptyState message="Sin movimientos para los filtros seleccionados." /> : <TableContainer component={Paper} variant="outlined"><Table size="small" sx={{ minWidth: 800 }}>
        <TableHead><TableRow>{['Fecha', 'Concepto', 'Cantidad', 'Monto unitario', 'Total (USD)', 'Método / referencia', 'Estado / acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{query.data.entries.map((entry) => <TableRow key={entry.id}>
          <TableCell>{formatPaymentDate(entry.entryDate)}</TableCell>
          <TableCell><Typography sx={{ fontWeight: 600 }}>{entry.name}</Typography><Typography variant="caption" color="text.secondary">{ACCOUNTING_KIND_LABELS[entry.kind]}{entry.appointmentId ? ` · Cita #${entry.appointmentId}` : ''}</Typography></TableCell>
          <TableCell>{entry.quantity}</TableCell><TableCell>{formatAmount(entry.unitAmount)}</TableCell><TableCell sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{formatAmount(entry.amount)}</TableCell>
          <TableCell>{entry.paymentMethodName}<Typography variant="caption" sx={{ display: 'block' }}>{entry.paymentReference || '—'}</Typography></TableCell>
          <TableCell><Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}><Chip size="small" label={entry.voidedAt ? 'Anulado' : 'Vigente'} variant="outlined" />
            {entry.voidReason && <Typography variant="caption">{entry.voidReason}</Typography>}
            {!entry.voidedAt && (entry.accountingEventId ? <Typography variant="caption">Se anula desde el pago de la cita.</Typography> : can('contabilidad:delete') && <Button color="error" onClick={() => setVoiding(entry)}>Anular</Button>)}
          </Stack></TableCell>
        </TableRow>)}</TableBody>
      </Table></TableContainer>}
      <AccountingPagination page={filters.page} pageSize={filters.pageSize} total={query.data?.total ?? 0} label="Movimientos por página" onChange={(pagination) => setFilters({ ...filters, ...pagination })} />
    </QueryBoundary>}
    {adding && <AccountingEntryDialog kind={kind === 'expense' ? 'expense' : 'income'} onClose={() => setAdding(false)} />}
    {voiding && <VoidEntryDialog entry={voiding} onClose={() => setVoiding(null)} />}
  </Stack>
}
