import { Drawer, Box, Stack, Typography, IconButton, Chip, Divider } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useAppointment } from '../hooks/useAppointments'
import { AppointmentActions } from './AppointmentActions'
import { AppointmentNotificationsSection } from './AppointmentNotificationsSection'
import { AppointmentDetailFields } from './AppointmentDetailFields'
import { AppointmentWorkflowPanel } from './workflow/AppointmentWorkflowPanel'
import { APPOINTMENT_MODALITY_LABELS, APPOINTMENT_STATUS_COLORS, APPOINTMENT_STATUS_LABELS } from '../utils/appointment-helpers'
type Props = { appointmentId: number | null; onClose: () => void; onEdit: (id: number) => void; onCancel: (id: number) => void }
export function AppointmentDetailDrawer({ appointmentId, onClose, onEdit, onCancel }: Props) {
  const query = useAppointment(appointmentId ?? undefined)
  const appointment = query.data
  return <Drawer anchor="right" open={appointmentId !== null} onClose={onClose} slotProps={{ paper: { sx: { width: { xs: '100%', sm: 440 } } } }}>
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box><Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary', letterSpacing: '0.05em' }}>DETALLE DE CITA</Typography><Typography variant="h3" sx={{ mt: 0.5 }}>{appointment?.patientName ?? '—'}</Typography></Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar"><CloseIcon sx={{ fontSize: 20 }} /></IconButton>
      </Stack>
      <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
        {appointment && <>
          <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
            <Chip label={APPOINTMENT_STATUS_LABELS[appointment.status]} size="small" color={APPOINTMENT_STATUS_COLORS[appointment.status]} />
            <Chip icon={appointment.modality === 'telemedicine' ? <VideocamOutlinedIcon sx={{ fontSize: 14 }} /> : <PlaceOutlinedIcon sx={{ fontSize: 14 }} />} label={APPOINTMENT_MODALITY_LABELS[appointment.modality]} size="small" variant="outlined" />
          </Stack>
          <AppointmentDetailFields appointment={appointment} />
          <Divider sx={{ my: 3 }} />
          <AppointmentNotificationsSection appointment={appointment} />
          <Divider sx={{ my: 3 }} />
          <AppointmentWorkflowPanel key={appointment.id} appointment={appointment} />
          <Divider sx={{ my: 3 }} />
          <AppointmentActions appointment={appointment} onEdit={() => onEdit(appointment.id)} onCancel={() => onCancel(appointment.id)} />
        </>}
      </QueryBoundary>
    </Box>
  </Drawer>
}
