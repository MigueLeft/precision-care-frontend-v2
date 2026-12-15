import { api } from '@/utils/api'
import type { PatientPending } from '@/features/workflow-settings'
import type { Appointment } from '../types'
export interface AppointmentNote { id: number; content: string; sharedWithSpecialist: boolean; createdAt: string; createdBy: number; authorName: string }
export interface AppointmentReschedule { id: number; previousStartAtUtc: string; previousEndAtUtc: string; previousTimezone: string; startAtUtc: string; endAtUtc: string; originTimezone: string; reason: string; createdAt: string; authorName: string }
export interface AppointmentWorkflow { reschedules: AppointmentReschedule[]; notes: AppointmentNote[]; pendingItems: PatientPending[] }
export interface NoteInput { content: string; sharedWithSpecialist: boolean }
export interface RescheduleInput { startAtUtc: string; endAtUtc: string; originTimezone: string; reason: string; note?: NoteInput }
export async function fetchAppointmentWorkflow(id: number) {
  const { data } = await api.get<AppointmentWorkflow>(`/appointments/${id}/workflow`)
  return data
}
export async function rescheduleAppointment(id: number, input: RescheduleInput) {
  const { data } = await api.post<{ appointment: Appointment }>(`/appointments/${id}/reschedules`, input)
  return data.appointment
}
export async function createAppointmentNote(id: number, input: NoteInput) {
  const { data } = await api.post<{ note: { id: number } }>(`/appointments/${id}/notes`, input)
  return data.note
}
export async function resolveAppointmentPending(id: number, pendingId: number) {
  const { data } = await api.patch<{ pendingItem: PatientPending }>(`/appointments/${id}/pending-items/${pendingId}/resolve`)
  return data.pendingItem
}
