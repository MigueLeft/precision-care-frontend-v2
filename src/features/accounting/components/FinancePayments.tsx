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
import { FinanceTransactionAmount } from './FinanceTransactionAmount'
import { FinanceVoidPaymentDialog } from './FinanceVoidPaymentDialog'

export function FinancePayments({ voidedOnly = false }: { voidedOnly?: boolean }) {
  const [filters, setFilters] = useState<FinanceFilters>({ page: 1, pageSize: 25 })
  const [voiding, setVoiding] = useState<FinancePayment | null>(null)
  const [editing, setEditing] = useState<FinancePayment | 'expense' | null>(null)
  const [history, setHistory] = useState<number | null>(null)
  const query = useFinancePayments({ ...filters, voided: voidedOnly ? 'true' : undefined })
  const { can } = useCan()
  return <Stack spacing={2}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      {(['from', 'to'] as const).map((name) => <TextField key={name} type="date" label={name === 'from' ? 'Desde' : 'Hasta'} value={filters[name] ?? ''} onChange={(e) => setFilters({ ...filters, [name]: e.target.value || undefined, page: 1 })} slotProps={{ inputLabel: { shrink: true } }} />)}
      {!voidedOnly && can('contabilidad:create') && <Button variant="contained" onClick={() => setEditing('expense')}>Registrar gasto</Button>}
    </Stack>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.items.length ? <EmptyState message="No hay movimientos en este período." /> : <TableContainer component={Paper} variant="outlined"><Table size="small" sx={{ minWidth: 650 }}>
        <TableHead><TableRow>{['Fecha / concepto', 'Tipo', 'Monto pagado', 'Acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{query.data.items.map((p) => <TableRow key={p.id}>
          <TableCell><Typography sx={{ fontWeight: 600 }}>{p.concept}</Typography><Typography variant="caption">{p.paymentDate}{p.paymentReference ? ` · Ref. ${p.paymentReference}` : ''}</Typography>
            {p.usdAmount > 0 && <Typography variant="caption" sx={{ display: 'block' }}>USD · {p.usdPaymentMethodName ?? p.paymentMethodName ?? '—'}</Typography>}
            {p.bsAmount > 0 && <Typography variant="caption" sx={{ display: 'block' }}>Bs · {p.bsPaymentMethodName ?? p.paymentMethodName ?? '—'}</Typography>}</TableCell>
          <TableCell><Chip size="small" label={p.voided ? 'Anulado' : p.kind === 'expense' ? 'Gasto' : p.kind === 'sale' ? 'Producto / servicio' : 'Cita'} /></TableCell>
          <TableCell><FinanceTransactionAmount {...p} /></TableCell>
          <TableCell><Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap' }}>{!p.voided && can('contabilidad:update') && <Button onClick={() => setEditing(p)}>Editar</Button>}{!p.voided && can('contabilidad:delete') && <Button color="error" onClick={() => setVoiding(p)}>Anular</Button>}<Button onClick={() => setHistory(p.id)}>Historial{p.version > 1 ? ` (${p.version})` : ''}</Button></Stack></TableCell>
        </TableRow>)}</TableBody>
      </Table></TableContainer>}
      <AccountingPagination page={filters.page} pageSize={filters.pageSize} total={query.data?.total ?? 0} label="Movimientos por página" onChange={(v) => setFilters({ ...filters, ...v })} />
    </QueryBoundary>
    {editing && <FinancePaymentDialog payment={editing === 'expense' ? undefined : editing} onClose={() => setEditing(null)} />}
    {history !== null && <FinanceHistoryDialog id={history} onClose={() => setHistory(null)} />}
    {voiding && <FinanceVoidPaymentDialog payment={voiding} onClose={() => setVoiding(null)} />}
  </Stack>
}
