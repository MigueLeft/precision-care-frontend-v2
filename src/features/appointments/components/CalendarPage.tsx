import { Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { AppButton } from '@/components/AppButton'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useAppointmentWorkspace } from '../hooks/useAppointmentWorkspace'
import { appointmentFormDefaultValues } from '../schemas/appointment-form.schema'
import { CalendarFilters } from './calendar/CalendarFilters'
import { CalendarHeader } from './calendar/CalendarHeader'
import { AppointmentsViewBody } from './AppointmentsViewBody'
import { AppointmentWorkspaceDialogs } from './AppointmentWorkspaceDialogs'
export function CalendarPage() {
  const w = useAppointmentWorkspace('calendar')
  return <Stack spacing={2.5}>
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h1">Calendario</Typography>
      {w.canCreate && <AppButton variant="contained" startIcon={<AddIcon />} onClick={() => w.setDraft(appointmentFormDefaultValues)}>Nueva cita</AppButton>}
    </Stack>
    <CalendarFilters filters={w.filters} specialists={w.canViewAll ? w.specialists : []} showScope={w.canViewAll} onChange={w.updateFilters} />
    <CalendarHeader view={w.calendar.view === 'list' ? 'week' : w.calendar.view} anchor={w.calendar.anchor} count={w.filtered.length} onViewChange={w.calendar.setView} onToday={w.calendar.goToday} onNavigate={w.calendar.navigate} onSelectDate={w.calendar.selectDate} />
    <QueryBoundary isLoading={w.query.isLoading} isError={w.query.isError} error={w.query.error}>
      <AppointmentsViewBody view={w.calendar.view} anchor={w.calendar.anchor} appointments={w.filtered} onOpen={w.setViewingId} onShowDay={w.calendar.showDay} onCreateAt={w.canCreate ? w.createAt : undefined} />
    </QueryBoundary>
    <AppointmentWorkspaceDialogs workspace={w} />
  </Stack>
}
