import { useState } from 'react'
import { Button, Chip, InputAdornment, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import type { SpecialistLookup } from '@/features/identity'
import type { AppointmentFilters } from '../../utils/filter-appointments'
import { defaultAppointmentFilters } from '../../utils/filter-appointments'
import { SpecialistLegend } from './SpecialistLegend'
type Props = { filters: AppointmentFilters; specialists: SpecialistLookup[]; showScope: boolean; onChange: (patch: Partial<AppointmentFilters>) => void }
export function CalendarFilters({ filters, specialists, showScope, onChange }: Props) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'))
  const [expanded, setExpanded] = useState(false)
  const showDetails = !mobile || expanded
  return <Stack spacing={3}>
    <TextField label="Buscar paciente o motivo" placeholder="Nombre del paciente o motivo de consulta…" value={filters.q} onChange={(event) => onChange({ q: event.target.value })}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} />
    <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
      {showScope && <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <Chip label="Mis citas" color={filters.scope === 'mine' ? 'primary' : 'default'} aria-pressed={filters.scope === 'mine'} variant={filters.scope === 'mine' ? 'filled' : 'outlined'} onClick={() => onChange({ scope: 'mine' })} />
        <Chip label="Todas las citas" color={filters.scope === 'all' ? 'primary' : 'default'} aria-pressed={filters.scope === 'all'} variant={filters.scope === 'all' ? 'filled' : 'outlined'} onClick={() => onChange({ scope: 'all' })} />
      </Stack>}
      <Button size="small" onClick={() => onChange(defaultAppointmentFilters)}>Restablecer filtros</Button>
    </Stack>
    {mobile && <Button variant="outlined" aria-expanded={showDetails} aria-controls="calendar-filter-details" onClick={() => setExpanded(!expanded)}>{expanded ? 'Ocultar filtros del calendario' : 'Mostrar filtros del calendario'}</Button>}
    {showDetails && <Stack id="calendar-filter-details" spacing={3}>
      <Stack spacing={1.5} role="group" aria-label="Filtrar por modalidad">
        <Typography variant="caption" sx={{ fontWeight: 600 }}>Modalidad</Typography>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 1.5 }}>
          {([{ value: '', label: 'Todas las modalidades' }, { value: 'in_person', label: 'Presencial' }, { value: 'telemedicine', label: 'Telemedicina' }] as const).map((option) => <Chip key={option.label} label={option.label} color={filters.modality === option.value ? 'primary' : 'default'} variant={filters.modality === option.value ? 'filled' : 'outlined'} aria-pressed={filters.modality === option.value} onClick={() => onChange({ modality: option.value })} />)}
        </Stack>
      </Stack>
      <SpecialistLegend specialists={specialists} selectedId={filters.specialistId} onSelect={(specialistId) => onChange({ specialistId })} statuses={filters.statuses} onStatusesChange={(statuses) => onChange({ statuses })} />
    </Stack>}
  </Stack>
}
