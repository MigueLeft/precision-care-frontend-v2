import { Chip, Stack, Typography } from '@mui/material'
import type { AccountingAppointment } from '../types'
import { formatPaymentDate } from '../utils/accounting-format'

export function AppointmentPaymentStatus({ appointment: a }: { appointment: AccountingAppointment }) {
  const excluded = ['cancelled_by_patient', 'cancelled_by_clinic', 'no_show'].includes(a.status)
  const date = a.paymentDate ? formatPaymentDate(a.paymentDate) : a.paidAt ? new Date(a.paidAt).toLocaleDateString('es-VE') : null
  return <Stack spacing={1} sx={{ minWidth: 210 }}>
    <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      <Chip size="small" label={a.balanceUsd === 0 ? 'Pagada' : a.collectedUsd > 0 ? 'Abono parcial' : 'Por pagar'} color={a.balanceUsd === 0 ? 'success' : 'warning'} />
      {date && a.collectedUsd > 0 && <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>{date}</Typography>}
    </Stack>
    {a.paymentMethodName && a.collectedUsd > 0 && <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      <Chip size="small" variant="outlined" label={a.paymentMethodName} sx={{ borderColor: a.paymentMethodColor ?? 'divider', borderLeftWidth: 5 }} />
      {a.paymentReference && <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>Ref. {a.paymentReference}</Typography>}
    </Stack>}
    {excluded && <Typography variant="caption">{a.status === 'no_show' ? 'No asistió' : 'Cancelada'} · excluida de cuentas por cobrar</Typography>}
  </Stack>
}
