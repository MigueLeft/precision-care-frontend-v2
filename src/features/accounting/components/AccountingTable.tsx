import { Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { useCan } from '@/features/identity'
import { EmptyState } from '@/components/EmptyState'
import type { AccountingAppointment } from '../types'
import { formatAmount } from '../utils/accounting-format'
import { AppointmentPaymentStatus } from './AppointmentPaymentStatus'

type Props = { appointments: AccountingAppointment[]; onPay: (a: AccountingAppointment) => void; onPrice: (a: AccountingAppointment) => void; onVoid: (a: AccountingAppointment) => void }
export function AccountingTable({ appointments, onPay, onPrice, onVoid }: Props) {
  const { can } = useCan()
  if (!appointments.length) return <EmptyState message="No hay citas para este estado de pago." />
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" sx={{ minWidth: 850 }}>
        <TableHead><TableRow>{['Fecha de cita', 'Paciente / especialista', 'Precio (USD)', 'Descuento', 'Total (USD)', 'Pago', 'Acciones'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
        <TableBody>{appointments.map((a) => {
          const excluded = ['cancelled_by_patient', 'cancelled_by_clinic', 'no_show'].includes(a.status)
          return (
            <TableRow key={a.id} hover>
              <TableCell>{new Date(a.startAtUtc).toLocaleDateString('es-VE')}</TableCell>
              <TableCell><Typography sx={{ fontWeight: 600 }}>{a.patientName}</Typography><Typography variant="body2" color="text.secondary">{a.paidSpecialistName ?? a.specialistName ?? 'Sin especialista'}</Typography></TableCell>
              <TableCell>{formatAmount(a.basePrice)}</TableCell>
              <TableCell>{a.discountPercent} %</TableCell>
              <TableCell sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{formatAmount(a.total)}</TableCell>
              <TableCell>
                <AppointmentPaymentStatus appointment={a} />
              </TableCell>
              <TableCell>
                <Stack direction="row" spacing={1}>
                  {a.balanceUsd !== 0 && !excluded && can('contabilidad:create') && <Button variant="contained" size="small" onClick={() => onPay(a)}>Pagar</Button>}
                  {(a.balanceUsd === 0 || excluded || !can('contabilidad:create')) && <Button size="small" onClick={() => onPay(a)}>Ver pagos</Button>}
                  {!a.paidAt && can('contabilidad:update') && <Button size="small" onClick={() => onPrice(a)}>Precio</Button>}
                  {a.collectedUsd > 0 && can('contabilidad:delete') && <Button size="small" color="error" onClick={() => onVoid(a)}>Anular cobros</Button>}
                  {a.collectedUsd > 0 && <Typography variant="caption">Cobrado: {formatAmount(a.collectedUsd)} USD · Saldo: {formatAmount(a.balanceUsd)} USD. Editar en Transacciones.</Typography>}
                </Stack>
              </TableCell>
            </TableRow>
          )
        })}</TableBody>
      </Table>
    </TableContainer>
  )
}
