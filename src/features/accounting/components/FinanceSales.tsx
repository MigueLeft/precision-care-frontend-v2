import { useState } from 'react'
import { Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { useCan } from '@/features/identity'
import { EmptyState } from '@/components/EmptyState'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useFinanceCharges } from '../hooks/useFinance'
import type { FinanceCharge } from '../types/finance'
import { FinancePaymentDialog } from './FinancePaymentDialog'
import { FinanceSaleDialog } from './FinanceSaleDialog'
import { AccountingPagination } from './AccountingPagination'
import { formatAmount } from '../utils/accounting-format'

export function FinanceSales() {
  const [pagination, setPagination] = useState({ page: 1, pageSize: 25 })
  const query = useFinanceCharges(pagination)
  const { can } = useCan()
  const [creating, setCreating] = useState(false)
  const [paying, setPaying] = useState<FinanceCharge | null>(null)
  return <Stack spacing={2}>
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between' }} spacing={1}>
      <Typography color="text.secondary">Cuentas de citas y ventas · Los abonos reducen el saldo en USD.</Typography>
      {can('contabilidad:create') && <Button variant="contained" onClick={() => setCreating(true)}>Nueva venta</Button>}
    </Stack>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.items.length ? <EmptyState message="Todavía no hay cuentas registradas." /> : <TableContainer component={Paper} variant="outlined"><Table size="small" sx={{ minWidth: 600 }}>
        <TableHead><TableRow>{['Concepto', 'Total USD', 'Cobrado USD', 'Saldo USD', 'Acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{query.data.items.map((c) => <TableRow key={c.id}>
          <TableCell><Typography sx={{ fontWeight: 600 }}>{c.concept}</Typography><Typography variant="caption">{c.patientName}</Typography></TableCell>
          <TableCell>{formatAmount(c.totalUsd)}</TableCell><TableCell>{formatAmount(c.collectedUsd)}</TableCell><TableCell sx={{ fontWeight: 600 }}>{formatAmount(c.balanceUsd)}</TableCell>
          <TableCell><Button onClick={() => setPaying(c)}>{c.balanceUsd != null && c.balanceUsd > 0 && can('contabilidad:create') ? 'Pagar / abonar' : 'Ver pagos'}</Button></TableCell>
        </TableRow>)}</TableBody>
      </Table></TableContainer>}
      <AccountingPagination {...pagination} total={query.data?.total ?? 0} label="Cuentas por página" onChange={setPagination} />
    </QueryBoundary>
    {creating && <FinanceSaleDialog onClose={() => setCreating(false)} />}
    {paying && <FinancePaymentDialog chargeId={paying.id} concept={paying.concept} balance={paying.balanceUsd} onClose={() => setPaying(null)} />}
  </Stack>
}
