import { Alert, Button, Divider, Paper, Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import type { Appointment } from '../../types'
import { useAppointmentWorkflow } from '../../hooks/useAppointmentWorkflow'
import { AppointmentPendingItems } from './AppointmentPendingItems'
import { AppointmentNotesSection } from './AppointmentNotesSection'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/appointment-helpers'
function schedule(start: string, end: string, timezone: string) {
  return `${new Date(start).toLocaleString('es-VE', { timeZone: timezone })} – ${new Date(end).toLocaleTimeString('es-VE', { timeZone: timezone })} (${timezone})`
}
export function AppointmentWorkflowPanel({ appointment }: { appointment: Appointment }) {
  const query = useAppointmentWorkflow(appointment.id)
  return <Stack spacing={2}>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {query.data && <>
        <AppointmentPendingItems appointmentId={appointment.id} items={query.data.pendingItems} />
        <Divider />
        <AppointmentNotesSection appointment={appointment} notes={query.data.notes} />
        {!!query.data.reschedules.length && <>
          <Divider /><Typography variant="h3">Historial de reprogramaciones</Typography>
          {query.data.reschedules.map((change) => <Paper key={change.id} variant="outlined" sx={{ p: 1.5 }}><Stack spacing={1}>
            <Typography variant="caption" color="text.secondary">{change.authorName} · {new Date(change.createdAt).toLocaleString('es-VE')}</Typography>
            {change.newAppointmentId && <Typography variant="body2" sx={{ fontWeight: 600 }}>Cita original #{change.appointmentId}: No asistió · Nueva cita #{change.newAppointmentId}</Typography>}
            <Typography variant="body2">Anterior: {schedule(change.previousStartAtUtc, change.previousEndAtUtc, change.previousTimezone)}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Nuevo: {schedule(change.startAtUtc, change.endAtUtc, change.originTimezone)}</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>Motivo: {change.reason}</Typography>
            {change.status && <Typography variant="body2">Estado: {change.previousStatus ? `${APPOINTMENT_STATUS_LABELS[change.previousStatus]} → ` : ''}{APPOINTMENT_STATUS_LABELS[change.status]}</Typography>}
          </Stack></Paper>)}
        </>}
      </>}
    </QueryBoundary>
    {query.isError && <Alert severity="warning" action={<Button onClick={() => void query.refetch()}>Reintentar</Button>}>Carga las notas y los pendientes antes de iniciar la consulta.</Alert>}
  </Stack>
}
