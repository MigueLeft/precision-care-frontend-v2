import { DateInput } from '@/components/ui/DateInput'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useRescheduleAppointment } from '../../hooks/useAppointmentWorkflow'
import { rescheduleDefaults, rescheduleFormSchema, reschedulePayload, type RescheduleFormValues } from '../../schemas/reschedule-form.schema'
import type { Appointment } from '../../types'
import { RESCHEDULE_STATUSES } from '../../schemas/appointment-status.schema'
type Props = { appointment: Appointment; onClose: () => void }
export function RescheduleAppointmentDialog({ appointment, onClose }: Props) {
  const save = useRescheduleAppointment(appointment.id, onClose)
  const { control, handleSubmit } = useForm<RescheduleFormValues>({ resolver: zodResolver(rescheduleFormSchema), defaultValues: rescheduleDefaults(appointment) })
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>Reprogramar cita · {appointment.patientName}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Alert severity="info">La cita anterior conservará su fecha y quedará como «No asistió». Se creará una cita futura activa con sus notas. Los pagos permanecerán en la cita anterior.</Alert>
      <Typography variant="body2" color="text.secondary">Horario actual: {new Date(appointment.startAtUtc).toLocaleString('es-VE', { timeZone: appointment.originTimezone })} ({appointment.originTimezone}). Las nuevas horas se ingresan en {timezone}.</Typography>
      <Controller name="date" control={control} render={({ field, fieldState }) => <DateInput {...field} label="Nueva fecha" required min={new Date().toLocaleDateString('en-CA')} error={!!fieldState.error} helperText={fieldState.error?.message} />} />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        {([{ name: 'startTime', label: 'Hora de inicio' }, { name: 'endTime', label: 'Hora de fin' }] as const).map(({ name, label }) => <Controller key={name} name={name} control={control} render={({ field, fieldState }) => <DateInput {...field} type="time" label={label} required error={!!fieldState.error} helperText={fieldState.error?.message} />} />)}
      </Stack>
      <Controller name="status" control={control} render={({ field, fieldState }) => <TextField {...field} select value={field.value ?? ''} label="Origen de la reprogramación" error={!!fieldState.error} helperText={fieldState.error?.message}>
        {RESCHEDULE_STATUSES.map((status) => <MenuItem key={status} value={status}>{status === 'no_show' ? 'El paciente no asistió' : status === 'rescheduled_by_patient' ? 'Solicitada por el paciente' : 'Solicitada por la clínica'}</MenuItem>)}
      </TextField>} />
      <Controller name="reason" control={control} render={({ field, fieldState }) => <TextField {...field} label="Motivo de la reprogramación" required multiline minRows={2} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'El motivo forma parte del historial de la cita.'} fullWidth />} />
      <Controller name="content" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nota personal (opcional)" multiline minRows={3} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Solo tú puedes ver esta nota, salvo que la compartas.'} fullWidth />} />
      <Controller name="sharedWithSpecialist" control={control} render={({ field }) => <FormControlLabel label="Ver especialista: permitir al especialista asignado ver esta nota" control={<Checkbox checked={field.value} onChange={field.onChange} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} onClick={handleSubmit((values) => save.mutate(reschedulePayload(values)))}>Guardar reprogramación</AppButton></DialogActions>
  </Dialog>
}
