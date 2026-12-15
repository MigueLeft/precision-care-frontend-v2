import { useState } from 'react'
import { AppButton } from '@/components/AppButton'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import { useCan } from '@/features/identity'
import { RescheduleAppointmentDialog } from './RescheduleAppointmentDialog'
import type { Appointment } from '../../types'
export function RescheduleAppointmentButton({ appointment }: { appointment: Appointment }) {
  const { can } = useCan()
  const [open, setOpen] = useState(false)
  if (!can('citas:update') || !['scheduled', 'confirmed', 'rescheduled_by_patient', 'rescheduled_by_clinic', 'no_show'].includes(appointment.status)) return null
  return <>
    <AppButton variant="outlined" startIcon={<EventRepeatIcon />} onClick={() => setOpen(true)}>Reprogramar cita</AppButton>
    {open && <RescheduleAppointmentDialog appointment={appointment} onClose={() => setOpen(false)} />}
  </>
}
