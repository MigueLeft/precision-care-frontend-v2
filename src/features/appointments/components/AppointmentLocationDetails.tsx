import { Link, Stack, Typography } from '@mui/material'
import type { Appointment } from '../types'

export function AppointmentLocationDetails({ appointment }: { appointment: Appointment }) {
  const remote = appointment.modality === 'telemedicine'
  return <Stack spacing={1}>
    <Typography variant="caption" color="text.secondary">{remote ? 'Ubicación del paciente' : 'Ubicación'}</Typography>
    <Typography sx={{ fontWeight: 600 }}>{remote
      ? [appointment.telemedicineCountry, appointment.telemedicineState, appointment.telemedicineCity].filter(Boolean).join(', ') || '—'
      : appointment.location ?? '—'}</Typography>
    {remote && <>
      <Typography variant="caption" color="text.secondary">Enlace de telemedicina</Typography>
      {appointment.telemedicineLink ? <Link href={appointment.telemedicineLink} target="_blank" rel="noopener noreferrer" sx={{ wordBreak: 'break-all' }}>{appointment.telemedicineLink}</Link> : <Typography>—</Typography>}
    </>}
  </Stack>
}
