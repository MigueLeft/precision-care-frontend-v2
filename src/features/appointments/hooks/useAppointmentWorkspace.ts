import { useState } from 'react'
import { useMe, useSpecialistsLookup, canViewAllAppointments, canViewUnconfirmedAppointments, hasPermission } from '@/features/identity'
import { useAppointments } from './useAppointments'
import { useCalendarNavigation } from './useCalendarNavigation'
import { useCreateAppointment, useUpdateAppointment } from './useAppointmentMutations'
import { defaultAppointmentFilters, filterAppointments, type AppointmentFilters } from '../utils/filter-appointments'
import { appointmentFormDefaultValues, type AppointmentFormValues } from '../schemas/appointment-form.schema'
import { mapFormToPayload, mapFormToUpdatePayload } from '../utils/appointment-mappers'
export function useAppointmentWorkspace(mode: 'list' | 'calendar') {
  const query = useAppointments()
  const { data: specialists = [] } = useSpecialistsLookup()
  const { data: me } = useMe()
  const calendar = useCalendarNavigation(mode === 'calendar' ? 'week' : 'list')
  const [filters, setFilters] = useState<AppointmentFilters>(defaultAppointmentFilters)
  const [draft, setDraft] = useState<AppointmentFormValues | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [viewingId, setViewingId] = useState<number | null>(null)
  const [cancelingId, setCancelingId] = useState<number | null>(null)
  const create = useCreateAppointment({ onSuccess: () => setDraft(null) })
  const update = useUpdateAppointment({ onSuccess: () => setEditingId(null) })
  const canViewAll = canViewAllAppointments(me)
  const canViewUnconfirmed = canViewUnconfirmedAppointments(me)
  const filtered = mode === 'calendar' && !filters.statuses.length ? [] : filterAppointments(query.data ?? [], filters, {
    mySpecialistId: me?.specialistId ?? null, myUserId: me?.id ?? null,
    restrictToMine: !canViewAll, hideUnconfirmed: !canViewUnconfirmed, range: mode === 'calendar' ? calendar.range : null,
  })
  const updateFilters = (patch: Partial<AppointmentFilters>) => setFilters((previous) => ({ ...previous, ...patch }))
  function submit(values: AppointmentFormValues) {
    if (editingId) update.mutate({ id: editingId, payload: mapFormToUpdatePayload(values, query.data?.find((a) => a.id === editingId)) })
    else create.mutate(mapFormToPayload(values))
  }
  function createAt(date: string, time: string) {
    if (date >= new Date().toLocaleDateString('en-CA')) setDraft({ ...appointmentFormDefaultValues, date, time })
  }
  return { query, specialists, calendar, filters, draft, setDraft, editingId, setEditingId, viewingId, setViewingId, cancelingId, setCancelingId,
    filtered, updateFilters, submit, createAt, canViewAll, canViewUnconfirmed, canCreate: hasPermission(me, 'citas:create'),
    editing: query.data?.find((appointment) => appointment.id === editingId), isSubmitting: create.isPending || update.isPending }
}
export type AppointmentWorkspace = ReturnType<typeof useAppointmentWorkspace>
