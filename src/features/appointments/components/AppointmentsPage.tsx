import { Stack, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { AppButton } from '@/components/AppButton'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useAppointmentWorkspace } from '../hooks/useAppointmentWorkspace'
import { appointmentFormDefaultValues } from '../schemas/appointment-form.schema'
import { AppointmentsToolbar } from './AppointmentsToolbar'
import { AppointmentsTable } from './AppointmentsTable'
import { AppointmentWorkspaceDialogs } from './AppointmentWorkspaceDialogs'
export function AppointmentsPage() {
  const w = useAppointmentWorkspace('list')
  return <Stack spacing={2}>
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h1">Citas</Typography>
      {w.canCreate && <AppButton variant="contained" startIcon={<AddIcon />} onClick={() => w.setDraft(appointmentFormDefaultValues)}>Nueva cita</AppButton>}
    </Stack>
    <AppointmentsToolbar filters={w.filters} specialists={w.specialists} isSpecialist={!w.canViewAll} showConfirmationFilter={w.canViewUnconfirmed} showDateRange onChange={w.updateFilters} />
    <Typography variant="body2" color="text.secondary">{w.filtered.length} citas con los filtros actuales.</Typography>
    <QueryBoundary isLoading={w.query.isLoading} isError={w.query.isError} error={w.query.error}>
      <AppointmentsTable appointments={w.filtered} onView={w.setViewingId} />
    </QueryBoundary>
    <AppointmentWorkspaceDialogs workspace={w} />
  </Stack>
}
