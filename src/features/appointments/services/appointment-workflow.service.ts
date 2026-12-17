import { api } from '@/utils/api'
import type { PatientPending } from '@/features/workflow-settings'
import type { Appointment, AppointmentStatus } from '../types'
export interface AppointmentNote { id: number; content: string; sharedWithSpecialist: boolean; createdAt: string; updatedAt: string; createdBy: number; authorName: string }
export interface AppointmentReschedule { appointmentId: number; newAppointmentId: number | null; previousStatus: AppointmentStatus | null; status: AppointmentStatus | null; id: number; previousStartAtUtc: string; previousEndAtUtc: string; previousTimezone: string; startAtUtc: string; endAtUtc: string; originTimezone: string; reason: string; createdAt: string; authorName: string }
export interface AppointmentWorkflow { reschedules: AppointmentReschedule[]; notes: AppointmentNote[]; pendingItems: PatientPending[] }
export interface NoteInput { content: string; sharedWithSpecialist: boolean }
export interface RescheduleInput { status: 'rescheduled_by_patient' | 'rescheduled_by_clinic' | 'no_show'; startAtUtc: string; endAtUtc: string; originTimezone: string; reason: string; note?: NoteInput }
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
export async function updateAppointmentNote(id: number, noteId: number, input: NoteInput) {
  const { data } = await api.patch<{ note: { id: number } }>(`/appointments/${id}/notes/${noteId}`, input)
  return data.note
}
export async function deleteAppointmentNote(id: number, noteId: number) {
  const { data } = await api.delete<{ note: { id: number } }>(`/appointments/${id}/notes/${noteId}`)
  return data.note
}
export async function resolveAppointmentPending(id: number, pendingId: number) {
  const { data } = await api.patch<{ pendingItem: PatientPending }>(`/appointments/${id}/pending-items/${pendingId}/resolve`)
  return data.pendingItem
}
