import type { Appointment, CreateAppointmentPayload } from '../types'
import type { AppointmentFormValues } from '../schemas/appointment-form.schema'
import { appointmentFormDefaultValues } from '../schemas/appointment-form.schema'
import {
  addMinutesIso,
  browserTimezone,
  combineDateTimeToUtc,
  getDurationMinutes,
  getPrimarySpecialist,
} from './appointment-helpers'

export function mapFormToPayload(
  values: AppointmentFormValues,
): CreateAppointmentPayload {
  const startAtUtc = combineDateTimeToUtc(values.date, values.time)
  return {
    patientId: values.patientId,
    basePrice: values.basePrice,
    discountPercent: values.discountPercent,
    startAtUtc,
    endAtUtc: addMinutesIso(startAtUtc, values.durationMin),
    originTimezone: browserTimezone,
    modality: values.modality,
    appointmentTypeId: values.appointmentTypeId,
    telemedicineCountry: values.telemedicineCountry || null,
    telemedicineState: values.telemedicineState || null,
    telemedicineCity: values.telemedicineCity || null,
    reason: values.reason?.trim() || undefined,
    telemedicineLink: values.telemedicineLink?.trim() || undefined,
    location: values.location?.trim() || undefined,
    specialistIds: [{ specialistId: values.specialistId, role: 'primary' }],
    ...(values.privateNote.trim() ? { note: { content: values.privateNote.trim(), sharedWithSpecialist: values.sharePrivateNote } } : {}),
  }
}

export function mapAppointmentToForm(
  appointment: Appointment,
): AppointmentFormValues {
  const start = new Date(appointment.startAtUtc)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    ...appointmentFormDefaultValues,
    basePrice: appointment.basePrice ?? null,
    discountPercent: appointment.discountPercent ?? 0,
    patientId: appointment.patientId,
    specialistId: getPrimarySpecialist(appointment)?.specialistId ?? 0,
    modality: appointment.modality,
    type: appointment.type ?? 'first_consultation',
    appointmentTypeId: appointment.appointmentTypeId ?? 0,
    telemedicineCountry: appointment.telemedicineCountry ?? '',
    telemedicineState: appointment.telemedicineState ?? '',
    telemedicineCity: appointment.telemedicineCity ?? '',
    date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
    durationMin: getDurationMinutes(appointment) || 60,
    reason: appointment.reason ?? '',
    telemedicineLink: appointment.telemedicineLink ?? '',
    location: appointment.location ?? '',
    remindEmail: true,
  }
}

// La edición de datos conserva el horario exacto; solo Reprogramar lo modifica.
export function mapFormToUpdatePayload(values: AppointmentFormValues, current?: Appointment) {
  return {
    modality: values.modality,
    appointmentTypeId: values.appointmentTypeId,
    ...(current && getPrimarySpecialist(current)?.specialistId === values.specialistId ? {} : {
      specialistIds: [{ specialistId: values.specialistId, role: 'primary' as const }, ...(current?.specialists.filter((s) => s.role !== 'primary' && s.specialistId !== values.specialistId).map((s) => ({ specialistId: s.specialistId, role: s.role })) ?? [])],
    }),
    telemedicineCountry: values.telemedicineCountry || null,
    telemedicineState: values.telemedicineState || null,
    telemedicineCity: values.telemedicineCity || null,
    reason: values.reason?.trim() || undefined,
    telemedicineLink: values.telemedicineLink?.trim() || undefined,
    location: values.location?.trim() || undefined,
  }
}
