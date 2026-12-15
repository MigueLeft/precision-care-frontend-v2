import { useState } from 'react'
import { Alert, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useCan } from '@/features/identity'
import type { Appointment } from '../../types'
import { useAppointmentWorkflow } from '../../hooks/useAppointmentWorkflow'
import { AppointmentNoteDialog } from './AppointmentNoteDialog'
import { AppointmentPendingItems } from './AppointmentPendingItems'
function schedule(start: string, end: string, timezone: string) {
  return `${new Date(start).toLocaleString('es-VE', { timeZone: timezone })} – ${new Date(end).toLocaleTimeString('es-VE', { timeZone: timezone })} (${timezone})`
}
export function AppointmentWorkflowPanel({ appointment }: { appointment: Appointment }) {
  const query = useAppointmentWorkflow(appointment.id)
  const { can } = useCan()
  const [noteOpen, setNoteOpen] = useState(false)
  return <Stack spacing={2}>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {query.data && <>
        <AppointmentPendingItems appointmentId={appointment.id} items={query.data.pendingItems} />
        <Divider />
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h3">Notas antes de la consulta</Typography>
          {can('citas:update') && ['scheduled', 'confirmed'].includes(appointment.status) && <Button size="small" onClick={() => setNoteOpen(true)}>Añadir nota</Button>}
        </Stack>
        <Typography variant="caption" color="text.secondary">Las notas privadas solo las ve su autor. Las compartidas también las ve el especialista asignado.</Typography>
        {!query.data.notes.length && <Typography color="text.secondary" variant="body2">No hay notas visibles para tu usuario.</Typography>}
        {query.data.notes.map((note) => <Paper key={note.id} variant="outlined" sx={{ p: 1.5 }}><Stack spacing={1}>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}><Typography variant="caption" sx={{ fontWeight: 600 }}>{note.authorName} · {new Date(note.createdAt).toLocaleString('es-VE')}</Typography><Chip size="small" label={note.sharedWithSpecialist ? 'Visible al especialista' : 'Privada'} variant="outlined" /></Stack>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{note.content}</Typography>
        </Stack></Paper>)}
        {!!query.data.reschedules.length && <>
          <Divider /><Typography variant="h3">Historial de reprogramaciones</Typography>
          {query.data.reschedules.map((change) => <Paper key={change.id} variant="outlined" sx={{ p: 1.5 }}><Stack spacing={1}>
            <Typography variant="caption" color="text.secondary">{change.authorName} · {new Date(change.createdAt).toLocaleString('es-VE')}</Typography>
            <Typography variant="body2">Anterior: {schedule(change.previousStartAtUtc, change.previousEndAtUtc, change.previousTimezone)}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Nuevo: {schedule(change.startAtUtc, change.endAtUtc, change.originTimezone)}</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>Motivo: {change.reason}</Typography>
          </Stack></Paper>)}
        </>}
      </>}
    </QueryBoundary>
    {query.isError && <Alert severity="warning" action={<Button onClick={() => void query.refetch()}>Reintentar</Button>}>Carga las notas y los pendientes antes de iniciar la consulta.</Alert>}
    {noteOpen && <AppointmentNoteDialog appointmentId={appointment.id} onClose={() => setNoteOpen(false)} />}
  </Stack>
}
