import { InlineFilters } from '@/components/ui/InlineFilters'
import { DateInput } from '@/components/ui/DateInput'
import { useState } from 'react'
import { Alert, Button, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useAccountingAppointments } from '../hooks/useAccounting'
import type { AccountingAppointment, AccountingFilters } from '../types'
import { AccountingTable } from './AccountingTable'
import { PaymentDialog } from './PaymentDialog'
import { FinancePaymentDialog } from './FinancePaymentDialog'
import { VoidPaymentDialog } from './VoidPaymentDialog'
import { AccountingPagination } from './AccountingPagination'

export function AccountingAppointments() {
  const [filters, setFilters] = useState<AccountingFilters>({ page: 1, pageSize: 25, status: 'all' })
  const [dialog, setDialog] = useState<{ appointment: AccountingAppointment; mode: 'pay' | 'price' | 'void' } | null>(null)
  const valid = !filters.from || !filters.to || filters.from <= filters.to
  const query = useAccountingAppointments(filters, valid)
  const update = (patch: Partial<AccountingFilters>) => setFilters({ ...filters, ...patch, page: 1 })
  return (
    <Stack spacing={2}>
      <InlineFilters>
        <TextField select label="Estado de pago" value={filters.status} sx={{ minWidth: 200 }} onChange={(e) => setFilters({ ...filters, page: 1, status: e.target.value as AccountingFilters['status'] })}>
          <MenuItem value="all">Todas las citas</MenuItem><MenuItem value="unpaid">Por pagar</MenuItem><MenuItem value="paid">Pagadas</MenuItem>
        </TextField>
        <TextField label="Buscar paciente" value={filters.q ?? ''} onChange={(e) => update({ q: e.target.value })} />
        <DateInput type="date" label="Cita desde" value={filters.from ?? ''} onChange={(e) => update({ from: e })} slotProps={{ inputLabel: { shrink: true } }} />
        <DateInput type="date" label="Cita hasta" value={filters.to ?? ''} onChange={(e) => update({ to: e })} slotProps={{ inputLabel: { shrink: true } }} />
        <Button onClick={() => void query.refetch()} disabled={query.isFetching}>Actualizar</Button>
      </InlineFilters>
        <Typography color="text.secondary">De la fecha de cita más reciente a la más antigua · USD</Typography>
      {!valid && <Alert severity="warning">La fecha final debe ser posterior o igual a la inicial.</Alert>}
      <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
        <AccountingTable appointments={query.data?.appointments ?? []} onPay={(appointment) => setDialog({ appointment, mode: 'pay' })}
          onPrice={(appointment) => setDialog({ appointment, mode: 'price' })} onVoid={(appointment) => setDialog({ appointment, mode: 'void' })} />
        <AccountingPagination page={filters.page} pageSize={filters.pageSize} total={query.data?.total ?? 0}
          label="Citas por página" onChange={(pagination) => setFilters({ ...filters, ...pagination })} />
      </QueryBoundary>
      {dialog && (dialog.mode === 'void' ? <VoidPaymentDialog appointment={dialog.appointment} onClose={() => setDialog(null)} />
        : dialog.mode === 'pay' ? <FinancePaymentDialog appointmentId={dialog.appointment.id} concept={`Cita #${dialog.appointment.id} · ${dialog.appointment.patientName}`} balance={dialog.appointment.balanceUsd ?? dialog.appointment.total} onClose={() => setDialog(null)} />
        : <PaymentDialog key={`${dialog.mode}-${dialog.appointment.id}`} appointment={dialog.appointment} mode={dialog.mode} onClose={() => setDialog(null)} />)}
    </Stack>
  )
}
