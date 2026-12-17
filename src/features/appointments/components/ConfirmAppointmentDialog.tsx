import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { TimeField12h } from '@/components/ui/TimeField12h'
import { DateInput } from '@/components/ui/DateInput'
import { useUpdateAppointment } from '../hooks/useAppointmentMutations'
import { mapAppointmentToForm } from '../utils/appointment-mappers'
import { addMinutesIso, browserTimezone, combineDateTimeToUtc } from '../utils/appointment-helpers'
import type { Appointment } from '../types'
import { DURATION_MIN, DURATION_MAX, DURATION_STEP_MIN } from '../schemas/appointment-form.schema'

const schema = z.object({
  date: z.iso.date('Selecciona una fecha válida.'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Selecciona una hora válida.'),
  durationMin: z.number().int().min(5).max(480).multipleOf(5),
})
type Values = z.infer<typeof schema>
export function ConfirmAppointmentDialog({ appointment, onClose }: { appointment: Appointment; onClose: () => void }) {
  const update = useUpdateAppointment({ onSuccess: onClose })
  const { control, handleSubmit } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: mapAppointmentToForm(appointment) })
  return <Dialog open fullWidth maxWidth="sm" onClose={update.isPending ? undefined : onClose}>
    <DialogTitle>Confirmar fecha y hora</DialogTitle>
    <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
      <Typography>{appointment.patientName}</Typography>
      <Alert severity="info">El horario tentativo se reservará al confirmar. Se verificará la disponibilidad del especialista.</Alert>
      <Controller name="date" control={control} render={({ field, fieldState }) => <DateInput {...field} type="date" label="Fecha" slotProps={{ inputLabel: { shrink: true } }} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={update.isPending} />} />
      <Controller name="time" control={control} render={({ field, fieldState }) => <TimeField12h label="Hora" value={field.value} onChange={field.onChange} onBlur={field.onBlur} disabled={update.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} />} />
      <Controller name="durationMin" control={control} render={({ field, fieldState }) => <TextField {...field} value={field.value ?? ''} type="number" label="Duración (min)" onChange={(e) => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} slotProps={{ htmlInput: { min: DURATION_MIN, max: DURATION_MAX, step: DURATION_STEP_MIN } }} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={update.isPending} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={update.isPending}>Cancelar</Button><AppButton variant="contained" loading={update.isPending} onClick={handleSubmit((v) => {
      const startAtUtc = combineDateTimeToUtc(v.date, v.time)
      update.mutate({ id: appointment.id, payload: { status: 'confirmed', startAtUtc, endAtUtc: addMinutesIso(startAtUtc, v.durationMin), originTimezone: browserTimezone } })
    })}>Confirmar cita</AppButton></DialogActions>
  </Dialog>
}
