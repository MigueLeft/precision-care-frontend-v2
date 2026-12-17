import type { ClinicalNotesDraft } from '@/features/consultations'

export type AppointmentModality = 'in_person' | 'telemedicine'

export type AppointmentType =
  | 'first_consultation'
  | 'with_specialist'
  | 'follow_up'

export type AppointmentStatus =
  | 'scheduled'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled_by_patient'
  | 'cancelled_by_clinic'
  | 'no_show'
  | 'rescheduled_by_patient'
  | 'rescheduled_by_clinic'

export type AppointmentRole = 'primary' | 'companion'

export type ReminderChannel = 'email' | 'whatsapp'

export interface AppointmentSpecialist {
  specialistId: number
  role: AppointmentRole
  fullName: string | null
}

export interface AppointmentReminder {
  id: number
  appointmentId: number
  channel: ReminderChannel
  recipient: string
  content: string | null
  sentAt: string
}

export interface IntakeAssignment {
  id: number
  intakeId: number | null
  /** Enlace público para llenarlo; solo viene mientras está pendiente. */
  link: string | null
  intakeName: string | null
  versionNumber: number | null
  completed: boolean
  startAt: string
  completedAt: string | null
  score: string | null
  interpretation: string | null
}

export interface Appointment {
  basePrice: number | null
  discountPercent: number
  paidAt: string | null
  id: number
  patientId: number
  startAtUtc: string
  endAtUtc: string
  originTimezone: string
  modality: AppointmentModality
  appointmentTypeId: number | null
  appointmentTypeName: string | null
  telemedicineCountry: string | null
  telemedicineState: string | null
  telemedicineCity: string | null
  type: AppointmentType | null
  telemedicineLink: string | null
  location: string | null
  status: AppointmentStatus
  reason: string | null
  // Adjuntado por el backend.
  specialists: AppointmentSpecialist[]
  patientName: string | null
  // Teléfono del paciente (E.164) para llamarle desde la agenda.
  patientPhone: string | null
  reminders?: AppointmentReminder[]
  intakeAssignments: IntakeAssignment[]
  // Usuario que creó la cita (la ve sin confirmar para confirmarla después).
  createdBy?: number | null
  // Notas clínicas precargadas (pasan a la consulta al iniciarla).
  preloadNotes?: ClinicalNotesDraft | null
  createdAt: string
  updatedAt: string
}

export interface CreateAppointmentPayload {
  basePrice?: number | null
  discountPercent?: number
  patientId: number
  startAtUtc: string
  endAtUtc: string
  originTimezone: string
  modality: AppointmentModality
  appointmentTypeId?: number
  telemedicineCountry?: string | null
  telemedicineState?: string | null
  telemedicineCity?: string | null
  type?: AppointmentType
  telemedicineLink?: string
  location?: string
  reason?: string
  specialistIds: { specialistId: number; role: AppointmentRole }[]
  note?: { content: string; sharedWithSpecialist: boolean }
}

export type UpdateAppointmentPayload = Partial<
  Omit<CreateAppointmentPayload, 'patientId'>
> & {
  status?: AppointmentStatus
}
