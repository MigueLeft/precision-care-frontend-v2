import { Button, Chip, InputAdornment, Stack, TextField, Typography } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import type { SpecialistLookup } from '@/features/identity'
import type { AppointmentFilters } from '../../utils/filter-appointments'
import { defaultAppointmentFilters } from '../../utils/filter-appointments'
import { SpecialistLegend } from './SpecialistLegend'
type Props = { filters: AppointmentFilters; specialists: SpecialistLookup[]; showScope: boolean; onChange: (patch: Partial<AppointmentFilters>) => void }
export function CalendarFilters({ filters, specialists, showScope, onChange }: Props) {
  return <Stack spacing={2}>
    <TextField label="Buscar paciente o motivo" placeholder="Nombre del paciente o motivo de consulta…" value={filters.q} onChange={(event) => onChange({ q: event.target.value })}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} />
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
      {showScope && <>
        <Chip label="Mis citas" color={filters.scope === 'mine' ? 'primary' : 'default'} aria-pressed={filters.scope === 'mine'} variant={filters.scope === 'mine' ? 'filled' : 'outlined'} onClick={() => onChange({ scope: 'mine' })} />
        <Chip label="Todas las citas" color={filters.scope === 'all' ? 'primary' : 'default'} aria-pressed={filters.scope === 'all'} variant={filters.scope === 'all' ? 'filled' : 'outlined'} onClick={() => onChange({ scope: 'all' })} />
      </>}
      <Typography variant="caption" color="text.secondary">Modalidad</Typography>
      {([{ value: '', label: 'Todas las modalidades' }, { value: 'in_person', label: 'Presencial' }, { value: 'telemedicine', label: 'Telemedicina' }] as const).map((option) => <Chip key={option.label} label={option.label} color={filters.modality === option.value ? 'primary' : 'default'} variant={filters.modality === option.value ? 'filled' : 'outlined'} aria-pressed={filters.modality === option.value} onClick={() => onChange({ modality: option.value })} />)}
      <Button size="small" onClick={() => onChange(defaultAppointmentFilters)}>Restablecer filtros</Button>
    </Stack>
    <SpecialistLegend specialists={specialists} selectedId={filters.specialistId} onSelect={(specialistId) => onChange({ specialistId })} statuses={filters.statuses} onStatusesChange={(statuses) => onChange({ statuses })} />
  </Stack>
}
