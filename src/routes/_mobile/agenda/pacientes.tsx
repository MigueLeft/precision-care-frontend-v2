import { createFileRoute } from '@tanstack/react-router'
import { MobilePatientsPage, patientsListOptions } from '@/features/patients'

export const Route = createFileRoute('/_mobile/agenda/pacientes')({
  loader: ({ context: { queryClient } }) =>
    queryClient.ensureQueryData(patientsListOptions()),
  component: MobilePatientsPage,
})
