import { useState } from 'react'
import { ConfirmAppointmentDialog } from './ConfirmAppointmentDialog'
import EventAvailableIcon from '@mui/icons-material/EventAvailable'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import { AppButton } from '@/components/AppButton'
import { canConfirmAppointments, useMe } from '@/features/identity'
import { useUpdateAppointment } from '../hooks/useAppointmentMutations'
import type { Appointment } from '../types'

type ConfirmAppointmentButtonProps = {
  appointment: Appointment
}

// Recepción/administración (o quien creó la cita) la confirma: solo entonces
// aparece en la lista del médico. También se puede quitar la confirmación.
export function ConfirmAppointmentButton({ appointment }: ConfirmAppointmentButtonProps) {
  const { data: me } = useMe()
  const update = useUpdateAppointment()
  const [confirming, setConfirming] = useState(false)

  const isCreator = me != null && appointment.createdBy === me.id && me.permissions.includes('citas:update')
  if (!canConfirmAppointments(me) && !isCreator) return null

  if (['scheduled', 'rescheduled_by_patient', 'rescheduled_by_clinic'].includes(appointment.status)) {
    return (
      <>
      <AppButton
        variant="contained"
        color="success"
        startIcon={<EventAvailableIcon sx={{ fontSize: 18 }} />}
        loading={update.isPending}
        onClick={() => setConfirming(true)}
      >
        Confirmar cita
      </AppButton>
      {confirming && <ConfirmAppointmentDialog appointment={appointment} onClose={() => setConfirming(false)} />}
      </>
    )
  }

  if (appointment.status === 'confirmed') {
    return (
      <AppButton
        variant="outlined"
        color="inherit"
        startIcon={<EventBusyOutlinedIcon sx={{ fontSize: 18 }} />}
        loading={update.isPending}
        onClick={() => update.mutate({ id: appointment.id, payload: { status: 'scheduled' } })}
      >
        Quitar confirmación
      </AppButton>
    )
  }

  return null
}
