import { z } from 'zod'
import type { Appointment } from '../types'
import { rescheduleStatusSchema } from './appointment-status.schema'
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Selecciona una hora válida.')
export const rescheduleFormSchema = z.object({
  status: rescheduleStatusSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecciona la nueva fecha.'),
  startTime: time, endTime: time,
  reason: z.string().trim().min(1, 'Indica el motivo de la reprogramación.').max(1000),
  content: z.string().trim().max(5000), sharedWithSpecialist: z.boolean(),
}).refine((value) => new Date(`${value.date}T${value.startTime}:00`) > new Date(), { message: 'Selecciona una fecha y hora futuras.', path: ['startTime'] })
  .refine((value) => value.endTime > value.startTime, { message: 'La hora de fin debe ser posterior a la de inicio, en la misma fecha.', path: ['endTime'] })
export type RescheduleFormValues = z.infer<typeof rescheduleFormSchema>
export function rescheduleDefaults(appointment: Appointment): Omit<RescheduleFormValues, 'status'> {
  const start = new Date(appointment.startAtUtc), end = new Date(appointment.endAtUtc)
  const timeValue = (date: Date) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return { date: start.toLocaleDateString('en-CA'), startTime: timeValue(start), endTime: timeValue(end), reason: '', content: '', sharedWithSpecialist: false }
}
export function reschedulePayload(values: RescheduleFormValues) {
  return {
    startAtUtc: new Date(`${values.date}T${values.startTime}:00`).toISOString(),
    endAtUtc: new Date(`${values.date}T${values.endTime}:00`).toISOString(),
    originTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    reason: values.reason,
    status: values.status,
    ...(values.content ? { note: { content: values.content, sharedWithSpecialist: values.sharedWithSpecialist } } : {}),
  }
}
