import { api } from '@/utils/api'

export interface AppointmentTypeCatalog {
  id: number
  name: string
  active: boolean
  legacyType: string | null
  specialistIds: number[]
}
export type AppointmentTypePayload = { name: string; active: boolean; specialistIds: number[] }

export async function fetchAppointmentTypes(scope: 'catalogs' | 'appointments') {
  return (await api.get<{ appointmentTypes: AppointmentTypeCatalog[] }>(`/${scope}/appointment-types`)).data.appointmentTypes
}
export async function saveAppointmentType(id: number | undefined, payload: AppointmentTypePayload) {
  const url = '/catalogs/appointment-types'
  return id === undefined ? api.post(url, payload) : api.patch(`${url}/${id}`, payload)
}
