import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack } from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AppButton } from '@/components/AppButton'
import { useCancelAppointment } from '../hooks/useAppointmentMutations'
import { CANCELLATION_STATUSES, cancellationFormSchema, type CancellationStatus } from '../schemas/appointment-status.schema'
import { AppointmentStatusSelect } from './AppointmentStatusSelect'
type Props = { id: number | null; onClose: () => void }
function CancellationForm({ id, onClose }: { id: number; onClose: () => void }) {
  const cancel = useCancelAppointment({ onSuccess: onClose })
  const { control, handleSubmit } = useForm<{ status: CancellationStatus }>({ resolver: zodResolver(cancellationFormSchema) })
  return <Dialog open onClose={cancel.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
    <DialogTitle>Cancelar cita</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <DialogContentText>Selecciona si la cancelación es por paciente, por clínica o por inasistencia. La cita se conservará en el historial.</DialogContentText>
      <Controller name="status" control={control} render={({ field: { ref, ...field }, fieldState }) => <AppointmentStatusSelect {...field} inputRef={ref} label="Estado de la cancelación" options={CANCELLATION_STATUSES} error={fieldState.error?.message} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={cancel.isPending}>Volver</Button><AppButton variant="contained" color="error" loading={cancel.isPending} onClick={handleSubmit(({ status }) => cancel.mutate({ id, status }))}>Cancelar cita</AppButton></DialogActions>
  </Dialog>
}
export function CancelAppointmentDialog({ id, onClose }: Props) {
  return id !== null ? <CancellationForm key={id} id={id} onClose={onClose} /> : null
}
