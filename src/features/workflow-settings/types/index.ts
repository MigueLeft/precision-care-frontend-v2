export const APPOINTMENT_STATES = ['scheduled', 'confirmed', 'rescheduled_by_patient', 'rescheduled_by_clinic', 'in_progress', 'completed', 'cancelled_by_patient', 'cancelled_by_clinic', 'no_show'] as const
export type CalendarColors = Record<(typeof APPOINTMENT_STATES)[number], string>
export interface PendingTemplateItem { code: string; label: string }
export interface PendingTemplate { id: number; name: string; active: boolean; items: PendingTemplateItem[] }
export type PendingTemplateInput = Omit<PendingTemplate, 'id'>
export interface PendingSelection { templateId: number; code: string }
export interface PatientPending { id: number; patientId: number; consultationId: number; groupName: string; code: string; label: string; createdAt: string }
