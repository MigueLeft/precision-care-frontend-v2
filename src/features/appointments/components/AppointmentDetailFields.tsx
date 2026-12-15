import { Box, Link, Stack, Typography } from '@mui/material'
import type { Appointment } from '../types'
import { APPOINTMENT_TYPE_LABELS, getDurationMinutes, getPrimarySpecialistName } from '../utils/appointment-helpers'
function Field({ label, value }: { label: string; value: string }) {
  return <Box><Typography sx={{ fontSize: 11, color: 'text.secondary', textTransform: 'uppercase' }}>{label}</Typography><Typography sx={{ fontSize: 14, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography></Box>
}
export function AppointmentDetailFields({ appointment }: { appointment: Appointment }) {
  const dateFormat = new Intl.DateTimeFormat('es-VE', { timeZone: appointment.originTimezone, dateStyle: 'short' })
  const timeFormat = new Intl.DateTimeFormat('es-VE', { timeZone: appointment.originTimezone, hour: 'numeric', minute: '2-digit', hour12: true })
  const start = new Date(appointment.startAtUtc), end = new Date(appointment.endAtUtc)
  return <Stack spacing={2} sx={{ mt: 3 }}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <Field label="Fecha" value={dateFormat.format(start)} />
      <Field label="Horario" value={`${timeFormat.format(start)} – ${timeFormat.format(end)} (${getDurationMinutes(appointment)} min)`} />
    </Stack>
    <Typography variant="caption" color="text.secondary">Zona horaria: {appointment.originTimezone}</Typography>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <Field label="Especialista" value={getPrimarySpecialistName(appointment) ?? '—'} />
      <Field label="Tipo" value={appointment.type ? APPOINTMENT_TYPE_LABELS[appointment.type] : '—'} />
    </Stack>
    <Field label="Motivo" value={appointment.reason ?? '—'} />
    {appointment.modality === 'telemedicine' ? <Box>
      <Typography sx={{ fontSize: 11, color: 'text.secondary', textTransform: 'uppercase' }}>Enlace de telemedicina</Typography>
      {appointment.telemedicineLink ? <Link href={appointment.telemedicineLink} target="_blank" rel="noopener noreferrer" sx={{ fontSize: 14, fontWeight: 600, wordBreak: 'break-all' }}>{appointment.telemedicineLink}</Link> : <Typography>—</Typography>}
    </Box> : <Field label="Ubicación" value={appointment.location ?? '—'} />}
  </Stack>
}
