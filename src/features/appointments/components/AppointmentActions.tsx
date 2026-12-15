import { Stack, Typography } from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import { useNavigate } from '@tanstack/react-router'
import { AppButton } from '@/components/AppButton'
import { hasPermission, useMe, VIEW_ALL_APPOINTMENTS } from '@/features/identity'
import { useConsultationByAppointment } from '@/features/consultations'
import type { Appointment } from '../types'
import { getPrimarySpecialist, isCancelled, isAwaitingConsultation } from '../utils/appointment-helpers'
import { useStartConsultation } from '../hooks/useAppointmentMutations'
import { AppointmentPreparationActions } from './AppointmentPreparationActions'
import { ConfirmAppointmentButton } from './ConfirmAppointmentButton'
import { useAppointmentWorkflow } from '../hooks/useAppointmentWorkflow'
import { RescheduleAppointmentButton } from './workflow/RescheduleAppointmentButton'

interface AppointmentActionsProps {
  appointment: Appointment
  onEdit: () => void
  onCancel: () => void
}

export function AppointmentActions({ appointment, onEdit, onCancel }: AppointmentActionsProps) {
  const navigate = useNavigate()
  const { data: me } = useMe()
  const { data: linkedConsultation } = useConsultationByAppointment(appointment.id)
  const startMutation = useStartConsultation({
    onSuccess: (result) =>
      navigate({
        to: '/consultas/$consultationId',
        params: { consultationId: String(result.consultation.id) },
      }),
  })
  const workflow = useAppointmentWorkflow(appointment.id)

  const primary = getPrimarySpecialist(appointment)
  const isAssignedSpecialist =
    me?.specialistId != null && me.specialistId === primary?.specialistId
  const can = (code: string) => hasPermission(me, code)
  // Con el permiso se puede ver (no editar) la consulta de otro médico.
  const canViewConsultation =
    can('consultas:read') && (isAssignedSpecialist || can(VIEW_ALL_APPOINTMENTS))
  const canStart = isAssignedSpecialist && can('consultas:create') && can('citas:update')
  const canUpdate = can('citas:update')

  function goToConsultation() {
    if (!linkedConsultation) return
    navigate({
      to: '/consultas/$consultationId',
      params: { consultationId: String(linkedConsultation.id) },
    })
  }

  if (isCancelled(appointment.status)) {
    return (
      <Stack spacing={1} sx={{ mt: 2 }}>
        <Typography sx={{ fontSize: '13px', color: 'text.secondary' }}>{appointment.status === 'no_show' ? 'El paciente no asistió a esta cita.' : 'Esta cita fue cancelada.'}</Typography>
        {appointment.status === 'no_show' && <RescheduleAppointmentButton appointment={appointment} />}
      </Stack>
    )
  }

  return (
    <Stack spacing={1} sx={{ mt: 2 }}>
      {appointment.status === 'in_progress' && isAssignedSpecialist && can('consultas:read') && (
        <AppButton
          variant="contained"
          startIcon={<PlayArrowIcon sx={{ fontSize: 18 }} />}
          disabled={!linkedConsultation}
          onClick={goToConsultation}
        >
          Continuar consulta
        </AppButton>
      )}

      {(appointment.status === 'completed' ||
        (appointment.status === 'in_progress' && !isAssignedSpecialist)) &&
        canViewConsultation && (
        <AppButton
          variant="outlined"
          startIcon={<DescriptionOutlinedIcon sx={{ fontSize: 18 }} />}
          disabled={!linkedConsultation}
          onClick={goToConsultation}
        >
          Ver consulta
        </AppButton>
      )}

      {(isAwaitingConsultation(appointment.status)) && (
        <>
          <ConfirmAppointmentButton appointment={appointment} />
          {canStart && (
            <AppButton
              variant="contained"
              startIcon={<PlayArrowIcon sx={{ fontSize: 18 }} />}
              loading={startMutation.isPending}
              disabled={!workflow.data || workflow.isFetching || workflow.isError}
              onClick={() => startMutation.mutate(appointment.id)}
            >
              Iniciar consulta
            </AppButton>
          )}
          {canUpdate && <AppointmentPreparationActions appointment={appointment} onEdit={onEdit} onCancel={onCancel} />}
        </>
      )}
    </Stack>
  )
}
