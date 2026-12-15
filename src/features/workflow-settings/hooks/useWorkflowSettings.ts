import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { blue, green, orange, grey, red, purple, teal } from '@mui/material/colors'
import { useCan, useMe } from '@/features/identity'
import { toast } from '@/utils/toast'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import { fetchCalendarColors, fetchPendingTemplates, saveCalendarColors, savePendingTemplate } from '../services/workflow-settings.service'
import type { CalendarColors, PendingTemplateInput } from '../types'
export const DEFAULT_CALENDAR_COLORS: CalendarColors = {
  rescheduled_by_patient: orange[700], rescheduled_by_clinic: purple[600],
  scheduled: blue[700], confirmed: teal[700], in_progress: orange[800], completed: green[700],
  cancelled_by_patient: red[700], cancelled_by_clinic: purple[700], no_show: grey[700],
}
export function useCalendarColors() {
  const { data: me } = useMe()
  return useQuery({ queryKey: ['workflow-settings', 'calendar-colors', me?.id], queryFn: async () => ({ ...DEFAULT_CALENDAR_COLORS, ...await fetchCalendarColors() }), enabled: !!me?.permissions.includes('citas:read'), staleTime: 60_000 })
}
export function useSaveCalendarColors() {
  const client = useQueryClient()
  const { data: me } = useMe()
  return useMutation({ mutationFn: saveCalendarColors, onSuccess: (colors) => {
    client.setQueryData(['workflow-settings', 'calendar-colors', me?.id], colors)
    toast.success('Colores personales del calendario guardados')
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudieron guardar los colores')) })
}
export function usePendingTemplates() {
  const { can } = useCan()
  return useQuery({ queryKey: ['workflow-settings', 'pending-templates'], queryFn: fetchPendingTemplates, enabled: can('catalogos:read') })
}
export function useSavePendingTemplate(onSuccess: () => void) {
  const client = useQueryClient()
  return useMutation({ mutationFn: ({ input, id }: { input: PendingTemplateInput; id?: number }) => savePendingTemplate(input, id), onSuccess: () => {
    void client.invalidateQueries({ queryKey: ['workflow-settings', 'pending-templates'] })
    toast.success('Grupo de pendientes guardado')
    onSuccess()
  }, onError: (error) => toast.error(getApiErrorMessage(error, 'No se pudo guardar el grupo de pendientes')) })
}
