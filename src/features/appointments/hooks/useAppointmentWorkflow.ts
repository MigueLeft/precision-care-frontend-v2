import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMe } from '@/features/identity'
import { toast } from '@/utils/toast'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import { createAppointmentNote, updateAppointmentNote, deleteAppointmentNote, fetchAppointmentWorkflow, rescheduleAppointment, resolveAppointmentPending, type NoteInput, type RescheduleInput } from '../services/appointment-workflow.service'
import { appointmentsKeys } from './appointments.keys'
export function useAppointmentWorkflow(id: number) {
  const { data: me } = useMe()
  return useQuery({ queryKey: ['appointment-workflow', me?.id, id], queryFn: () => fetchAppointmentWorkflow(id), enabled: !!me && id > 0 })
}
export function useRescheduleAppointment(id: number, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn: (input: RescheduleInput) => rescheduleAppointment(id, input), onSuccess: async (appointment) => {
    await Promise.all([client.invalidateQueries({ queryKey: appointmentsKeys.all }), client.invalidateQueries({ queryKey: ['appointment-workflow'] }), client.invalidateQueries({ queryKey: ['accounting'] })])
    toast.success(`Se creó la cita #${appointment.id}. La anterior quedó como No asistió.`)
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo reprogramar la cita')) })
}
export function useCreateAppointmentNote(id: number, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn: (input: NoteInput) => createAppointmentNote(id, input), onSuccess: () => {
    void client.invalidateQueries({ queryKey: ['appointment-workflow'] })
    toast.success('Nota guardada')
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo guardar la nota')) })
}
export function useResolveAppointmentPending(id: number) {
  const client = useQueryClient()
  return useMutation({ mutationFn: (pendingId: number) => resolveAppointmentPending(id, pendingId), onSuccess: () => {
    void client.invalidateQueries({ queryKey: ['appointment-workflow'] })
    toast.success('Pendiente marcado como resuelto')
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo resolver el pendiente')) })
}
export function useUpdateAppointmentNote(id: number, noteId: number, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn: (input: NoteInput) => updateAppointmentNote(id, noteId, input), onSuccess: async () => {
    await client.invalidateQueries({ queryKey: ['appointment-workflow'] })
    toast.success('Nota actualizada')
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo editar la nota')) })
}
export function useDeleteAppointmentNote(id: number, onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn: (noteId: number) => deleteAppointmentNote(id, noteId), onSuccess: async () => {
    await client.invalidateQueries({ queryKey: ['appointment-workflow'] })
    toast.success('Nota eliminada')
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo eliminar la nota')) })
}
