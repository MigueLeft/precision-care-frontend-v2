import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useCancelAppointment } from '../hooks/useAppointmentMutations'
type Props = { id: number | null; onClose: () => void }
export function CancelAppointmentDialog({ id, onClose }: Props) {
  const cancel = useCancelAppointment({ onSuccess: onClose })
  return <ConfirmDialog open={id !== null} title="Cancelar cita" description="¿Cancelar esta cita? El paciente y el especialista dejarán de verla como activa." confirmLabel="Cancelar cita" isConfirming={cancel.isPending} onConfirm={() => id && cancel.mutate(id)} onClose={onClose} />
}
