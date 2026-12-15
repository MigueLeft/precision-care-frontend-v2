import { Stack } from '@mui/material'
import { useSpecialistsLookup } from '@/features/identity'
import type { AppointmentFilters } from '../../utils/filter-appointments'
import { CalendarFilters } from '../calendar/CalendarFilters'
type Props = { filters: AppointmentFilters; showConfirmation: boolean; showDoctor: boolean; onChange: (patch: Partial<AppointmentFilters>) => void }
export function AgendaFilters({ filters, showDoctor, onChange }: Props) {
  const { data: specialists = [] } = useSpecialistsLookup()
  return <Stack sx={{ px: 2, pt: 2 }}><CalendarFilters filters={filters} specialists={showDoctor ? specialists : []} showScope={showDoctor} onChange={onChange} /></Stack>
}
