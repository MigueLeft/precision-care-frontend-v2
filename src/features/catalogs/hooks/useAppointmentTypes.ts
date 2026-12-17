import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from '@/utils/toast'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import { fetchAppointmentTypes, saveAppointmentType, type AppointmentTypePayload } from '../services/appointment-types.service'

const key = ['catalogs', 'appointment-types'] as const
export function useAppointmentTypes(scope: 'catalogs' | 'appointments' = 'catalogs') {
  return useQuery({ queryKey: [...key, scope], queryFn: () => fetchAppointmentTypes(scope) })
}
export function useSaveAppointmentType(onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id?: number; payload: AppointmentTypePayload }) => saveAppointmentType(id, payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: key })
      void client.invalidateQueries({ queryKey: ['appointments'] })
      toast.success('Tipo de cita guardado')
      onSuccess()
    },
    onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo guardar el tipo de cita.')),
  })
}
