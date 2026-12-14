import type { SpecialistLookup } from '@/features/identity'

export function specialistAppointmentPrice(specialists: SpecialistLookup[], specialistId: number): number | null {
  return specialists.find((item) => item.id === specialistId && item.active)?.defaultAppointmentPrice ?? null
}
