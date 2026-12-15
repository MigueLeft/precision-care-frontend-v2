import { Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { useCan } from '@/features/identity'
import type { PatientPending } from '@/features/workflow-settings'
import { useResolveAppointmentPending } from '../../hooks/useAppointmentWorkflow'
type Props = { appointmentId: number; items: PatientPending[] }
export function AppointmentPendingItems({ appointmentId, items }: Props) {
  const { can } = useCan()
  const resolve = useResolveAppointmentPending(appointmentId)
  return <Stack spacing={1.5}>
    <Typography variant="h3">Pendientes del paciente {items.length > 0 && <Chip size="small" color="warning" label={items.length} />}</Typography>
    {!items.length && <Typography color="text.secondary" variant="body2">No tiene pendientes activos.</Typography>}
    {items.map((item) => <Paper key={item.id} variant="outlined" sx={{ p: 1.5 }}><Stack spacing={1}>
      <Typography sx={{ fontWeight: 600 }}>{item.groupName} · {item.code}</Typography>
      <Typography variant="body2">{item.label}</Typography>
      <Typography variant="caption" color="text.secondary">Desde {new Date(item.createdAt).toLocaleDateString('es-VE')} · Consulta #{item.consultationId}</Typography>
      {can('consultas:update') && <Button size="small" sx={{ alignSelf: 'flex-start' }} disabled={resolve.isPending} onClick={() => resolve.mutate(item.id)}>Marcar como resuelto</Button>}
    </Stack></Paper>)}
  </Stack>
}
