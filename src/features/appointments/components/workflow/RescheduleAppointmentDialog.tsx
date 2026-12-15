import { DateInput } from '@/components/ui/DateInput'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useRescheduleAppointment } from '../../hooks/useAppointmentWorkflow'
import type { Appointment } from '../../types'
const schema = z.object({
  start: z.string().min(1, 'Selecciona la nueva fecha y hora.'), end: z.string().min(1, 'Selecciona la hora de fin.'),
  reason: z.string().trim().min(1, 'Indica el motivo de la reprogramación.').max(1000),
  content: z.string().trim().max(5000), sharedWithSpecialist: z.boolean(),
}).refine((value) => Number.isFinite(new Date(value.start).getTime()) && new Date(value.start) > new Date(), { message: 'Selecciona una fecha y hora futuras.', path: ['start'] })
  .refine((value) => new Date(value.end) > new Date(value.start), { message: 'La cita debe terminar después de empezar.', path: ['end'] })
function localInput(iso: string) {
  const date = new Date(iso)
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}
type Props = { appointment: Appointment; onClose: () => void }
export function RescheduleAppointmentDialog({ appointment, onClose }: Props) {
  const save = useRescheduleAppointment(appointment.id, onClose)
  const { control, handleSubmit } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { start: localInput(appointment.startAtUtc), end: localInput(appointment.endAtUtc), reason: '', content: '', sharedWithSpecialist: false } })
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>Reprogramar cita · {appointment.patientName}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Alert severity="info">Se conservarán el horario anterior, el motivo, el autor y la fecha del cambio. El precio y los pagos de esta cita se mantienen.</Alert>
      <Typography variant="body2" color="text.secondary">Horario actual: {new Date(appointment.startAtUtc).toLocaleString('es-VE', { timeZone: appointment.originTimezone })} ({appointment.originTimezone}). Las nuevas horas se ingresan en {timezone}.</Typography>
      {(['start', 'end'] as const).map((name) => <Controller key={name} name={name} control={control} render={({ field, fieldState }) => <DateInput {...field} type="datetime-local" label={name === 'start' ? 'Nuevo inicio' : 'Nuevo fin'} error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ inputLabel: { shrink: true } }} fullWidth />} />)}
      <Controller name="reason" control={control} render={({ field, fieldState }) => <TextField {...field} label="Motivo de la reprogramación" required multiline minRows={2} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'El motivo forma parte del historial de la cita.'} fullWidth />} />
      <Controller name="content" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nota personal (opcional)" multiline minRows={3} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Solo tú puedes ver esta nota, salvo que la compartas.'} fullWidth />} />
      <Controller name="sharedWithSpecialist" control={control} render={({ field }) => <FormControlLabel label="Ver especialista: permitir al especialista asignado ver esta nota" control={<Checkbox checked={field.value} onChange={field.onChange} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} onClick={handleSubmit((values) => save.mutate({ startAtUtc: new Date(values.start).toISOString(), endAtUtc: new Date(values.end).toISOString(), originTimezone: timezone, reason: values.reason, ...(values.content ? { note: { content: values.content, sharedWithSpecialist: values.sharedWithSpecialist } } : {}) }))}>Guardar reprogramación</AppButton></DialogActions>
  </Dialog>
}
