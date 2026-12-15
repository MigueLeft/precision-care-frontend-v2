import { api } from '@/utils/api'
import type { CalendarColors, PendingTemplate, PendingTemplateInput } from '../types'
export async function fetchCalendarColors() {
  const { data } = await api.get<{ colors: Partial<CalendarColors> | null }>('/workflow-settings/calendar-colors')
  return data.colors
}
export async function saveCalendarColors(colors: CalendarColors) {
  const { data } = await api.put<{ colors: CalendarColors }>('/workflow-settings/calendar-colors', { colors })
  return data.colors
}
export async function fetchPendingTemplates() {
  const { data } = await api.get<{ templates: PendingTemplate[] }>('/workflow-settings/pending-templates')
  return data.templates
}
export async function savePendingTemplate(input: PendingTemplateInput, id?: number) {
  const { data } = id ? await api.patch<{ template: PendingTemplate }>(`/workflow-settings/pending-templates/${id}`, input) : await api.post<{ template: PendingTemplate }>('/workflow-settings/pending-templates', input)
  return data.template
}
