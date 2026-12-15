import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useCreateAppointmentNote, useUpdateAppointmentNote } from '../../hooks/useAppointmentWorkflow'
import type { AppointmentNote } from '../../services/appointment-workflow.service'
const schema = z.object({ content: z.string().trim().min(1, 'Escribe la nota.').max(5000), sharedWithSpecialist: z.boolean() })
type Props = { appointmentId: number; note?: AppointmentNote; onClose: () => void }
export function AppointmentNoteDialog({ appointmentId, note, onClose }: Props) {
  const create = useCreateAppointmentNote(appointmentId, onClose)
  const update = useUpdateAppointmentNote(appointmentId, note?.id ?? 0, onClose)
  const save = note ? update : create
  const { control, handleSubmit } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { content: note?.content ?? '', sharedWithSpecialist: note?.sharedWithSpecialist ?? false } })
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{note ? 'Editar nota' : 'Nota antes de la consulta'}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Controller name="content" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nota personal" multiline minRows={4} fullWidth error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Privada: solo tú podrás verla, salvo que marques Ver especialista.'} />} />
      <Controller name="sharedWithSpecialist" control={control} render={({ field }) => <FormControlLabel label="Ver especialista: compartir con el especialista asignado" control={<Checkbox checked={field.value} onChange={field.onChange} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} onClick={handleSubmit((values) => save.mutate(values))}>Guardar nota</AppButton></DialogActions>
  </Dialog>
}
