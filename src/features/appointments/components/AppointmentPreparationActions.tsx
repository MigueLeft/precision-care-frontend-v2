import { useNavigate } from '@tanstack/react-router'
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import { AppButton } from '@/components/AppButton'
import type { Appointment } from '../types'
import { SendIntakeAssignmentButton } from './SendIntakeAssignmentButton'
import { RescheduleAppointmentButton } from './workflow/RescheduleAppointmentButton'
import { useSendReminder } from '../hooks/useAppointmentMutations'
type Props = { appointment: Appointment; onEdit: () => void; onCancel: () => void }
export function AppointmentPreparationActions({ appointment, onEdit, onCancel }: Props) {
  const navigate = useNavigate()
  const reminder = useSendReminder()
  return <>
    <AppButton variant="outlined" startIcon={<PlaylistAddCheckIcon sx={{ fontSize: 18 }} />} onClick={() => navigate({ to: '/citas/$appointmentId/precarga', params: { appointmentId: String(appointment.id) } })}>Precargar datos de la consulta</AppButton>
    <AppButton variant="outlined" startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />} onClick={onEdit}>Editar cita</AppButton>
    <RescheduleAppointmentButton appointment={appointment} />
    <AppButton variant="outlined" color="error" startIcon={<CancelOutlinedIcon sx={{ fontSize: 16 }} />} onClick={onCancel}>Cancelar cita</AppButton>
    <AppButton variant="text" startIcon={<NotificationsNoneIcon sx={{ fontSize: 16 }} />} loading={reminder.isPending} onClick={() => reminder.mutate(appointment.id)}>Enviar recordatorio manual</AppButton>
    <SendIntakeAssignmentButton appointmentId={appointment.id} patientId={appointment.patientId} />
  </>
}
