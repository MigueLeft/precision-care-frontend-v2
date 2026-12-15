import type { CalendarColors } from '@/features/workflow-settings'
import type { Appointment } from '../types'
export function appointmentColor(appointment: Appointment, colors: CalendarColors): string {
  return colors[appointment.status]
}
export function isUnconfirmed(appointment: Appointment): boolean {
  return appointment.status === 'scheduled'
}
