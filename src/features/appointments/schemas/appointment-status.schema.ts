import { z } from 'zod'
export const RESCHEDULE_STATUSES = ['rescheduled_by_patient', 'rescheduled_by_clinic', 'no_show'] as const
export const CANCELLATION_STATUSES = ['cancelled_by_patient', 'cancelled_by_clinic', 'no_show'] as const
export const rescheduleStatusSchema = z.enum(RESCHEDULE_STATUSES, { error: 'Selecciona el estado de la cita reprogramada.' })
export const cancellationFormSchema = z.object({ status: z.enum(CANCELLATION_STATUSES, { error: 'Selecciona el estado de la cancelación.' }) })
export type CancellationStatus = typeof CANCELLATION_STATUSES[number]
