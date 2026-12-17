import { useState } from 'react'
import { Button, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useCan } from '@/features/identity'
import { useFinancePayments } from '../hooks/useFinance'
import type { FinanceFilters, FinancePayment } from '../types/finance'
import { FinancePaymentDialog } from './FinancePaymentDialog'
import { FinanceHistoryDialog } from './FinanceHistoryDialog'
import { AccountingPagination } from './AccountingPagination'
import { formatAmount } from '../utils/accounting-format'

export function FinancePayments() {
  const [filters, setFilters] = useState<FinanceFilters>({ page: 1, pageSize: 25 })
  const [editing, setEditing] = useState<FinancePayment | 'expense' | null>(null)
  const [history, setHistory] = useState<number | null>(null)
  const query = useFinancePayments(filters)
  const { can } = useCan()
  return <Stack spacing={2}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      {(['from', 'to'] as const).map((name) => <TextField key={name} type="date" label={name === 'from' ? 'Desde' : 'Hasta'} value={filters[name] ?? ''} onChange={(e) => setFilters({ ...filters, [name]: e.target.value || undefined, page: 1 })} slotProps={{ inputLabel: { shrink: true } }} />)}
      {can('contabilidad:create') && <Button variant="contained" onClick={() => setEditing('expense')}>Registrar gasto</Button>}
    </Stack>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.items.length ? <EmptyState message="No hay movimientos en este período." /> : <TableContainer component={Paper} variant="outlined"><Table size="small" sx={{ minWidth: 850 }}>
        <TableHead><TableRow>{['Fecha / concepto', 'Tipo', 'USD', 'Bs', 'Tasa Bs/USD', 'Equivalente USD', 'Acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{query.data.items.map((p) => <TableRow key={p.id}>
          <TableCell><Typography sx={{ fontWeight: 600 }}>{p.concept}</Typography><Typography variant="caption">{p.paymentDate} · {p.paymentMethodName}</Typography></TableCell>
          <TableCell><Chip size="small" label={p.voided ? 'Anulado' : p.kind === 'expense' ? 'Gasto' : p.kind === 'sale' ? 'Producto / servicio' : 'Cita'} /></TableCell>
          <TableCell>{formatAmount(p.usdAmount)}</TableCell><TableCell>{formatAmount(p.bsAmount)}</TableCell><TableCell>{p.rate ?? '—'}</TableCell><TableCell>{formatAmount(p.creditedUsd)}</TableCell>
          <TableCell><Stack direction="row">{!p.voided && can('contabilidad:update') && <Button onClick={() => setEditing(p)}>Editar</Button>}<Button onClick={() => setHistory(p.id)}>Historial{p.version > 1 ? ` (${p.version})` : ''}</Button></Stack></TableCell>
        </TableRow>)}</TableBody>
      </Table></TableContainer>}
      <AccountingPagination page={filters.page} pageSize={filters.pageSize} total={query.data?.total ?? 0} label="Movimientos por página" onChange={(v) => setFilters({ ...filters, ...v })} />
    </QueryBoundary>
    {editing && <FinancePaymentDialog payment={editing === 'expense' ? undefined : editing} onClose={() => setEditing(null)} />}
    {history !== null && <FinanceHistoryDialog id={history} onClose={() => setHistory(null)} />}
  </Stack>
}
