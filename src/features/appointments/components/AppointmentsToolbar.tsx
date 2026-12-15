import { Button, FormControl, InputAdornment, InputLabel, MenuItem, Select, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined'
import { DateInput } from '@/components/ui/DateInput'
import { InlineFilters } from '@/components/ui/InlineFilters'
import type { SpecialistLookup } from '@/features/identity'
import { defaultAppointmentFilters, isDefaultFilters, type AppointmentFilters } from '../utils/filter-appointments'
import { APPOINTMENT_MODALITY_LABELS } from '../utils/appointment-helpers'
import type { AppointmentModality } from '../types'
import { ConfirmationFilterSelect } from './ConfirmationFilterSelect'
import { StatusFilterSelect } from './StatusFilterSelect'
type Props = { filters: AppointmentFilters; specialists: SpecialistLookup[]; onChange: (patch: Partial<AppointmentFilters>) => void; isSpecialist: boolean; showConfirmationFilter: boolean; showDateRange: boolean }
export function AppointmentsToolbar({ filters, specialists, onChange, isSpecialist, showConfirmationFilter, showDateRange }: Props) {
  return <InlineFilters>
    {!isSpecialist && <ToggleButtonGroup size="small" exclusive value={filters.scope} onChange={(_, value: 'mine' | 'all' | null) => value && onChange({ scope: value })}>
      <ToggleButton value="mine">Mis citas</ToggleButton><ToggleButton value="all">Todas</ToggleButton>
    </ToggleButtonGroup>}
    <TextField label="Buscar paciente o motivo" value={filters.q} onChange={(event) => onChange({ q: event.target.value })}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} />
    {showDateRange && <>
      <DateInput label="Desde" value={filters.from} onChange={(from) => onChange({ from })} />
      <DateInput label="Hasta" value={filters.to} onChange={(to) => onChange({ to })} />
    </>}
    {showConfirmationFilter && <ConfirmationFilterSelect value={filters.confirmation} onChange={(confirmation) => onChange({ confirmation })} />}
    <StatusFilterSelect value={filters.statuses} onChange={(statuses) => onChange({ statuses })} />
    <FormControl><InputLabel id="appt-modality-label">Modalidad</InputLabel><Select labelId="appt-modality-label" label="Modalidad" value={filters.modality} onChange={(event) => onChange({ modality: event.target.value as AppointmentModality | '' })}>
      <MenuItem value="">Todas</MenuItem>{(['in_person', 'telemedicine'] as const).map((key) => <MenuItem key={key} value={key}>{APPOINTMENT_MODALITY_LABELS[key]}</MenuItem>)}
    </Select></FormControl>
    <FormControl><InputLabel id="appt-specialist-label">Especialista</InputLabel><Select<number | ''> labelId="appt-specialist-label" label="Especialista" value={filters.specialistId} onChange={(event) => onChange({ specialistId: event.target.value === '' ? '' : Number(event.target.value) })}>
      <MenuItem value="">Todos</MenuItem>{specialists.map((specialist) => <MenuItem key={specialist.id} value={specialist.id}>{specialist.name} {specialist.lastName}</MenuItem>)}
    </Select></FormControl>
    {!isDefaultFilters(filters) && <Button color="inherit" startIcon={<FilterAltOffOutlinedIcon fontSize="small" />} onClick={() => onChange(defaultAppointmentFilters)}>Limpiar filtros</Button>}
  </InlineFilters>
}
