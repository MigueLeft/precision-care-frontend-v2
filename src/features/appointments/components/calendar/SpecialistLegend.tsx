import { Chip, Stack, Typography } from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'
import type { SpecialistLookup } from '@/features/identity'
import { useCalendarColors, DEFAULT_CALENDAR_COLORS } from '@/features/workflow-settings'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/appointment-helpers'
import type { AppointmentStatus } from '../../types'
type Props = { specialists: SpecialistLookup[]; selectedId: number | ''; onSelect: (id: number | '') => void; statuses: AppointmentStatus[]; onStatusesChange: (value: AppointmentStatus[]) => void }
export function SpecialistLegend({ specialists, selectedId, onSelect, statuses, onStatusesChange }: Props) {
  const { data: saved } = useCalendarColors()
  const colors = saved ?? DEFAULT_CALENDAR_COLORS
  const keys = Object.keys(colors) as AppointmentStatus[]
  return <Stack spacing={3}>
    {specialists.length > 0 && <Stack spacing={1.5} role="group" aria-label="Filtrar por especialista">
      <Typography variant="caption" sx={{ fontWeight: 600 }}>Especialista</Typography>
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 1.5 }}>
      <Chip label="Todos los especialistas" color={selectedId === '' ? 'primary' : 'default'} variant={selectedId === '' ? 'filled' : 'outlined'} aria-pressed={selectedId === ''} onClick={() => onSelect('')} />
      {specialists.map((specialist) => <Chip key={specialist.id} label={`${specialist.name} ${specialist.lastName}`} variant={selectedId === specialist.id ? 'filled' : 'outlined'} color={selectedId === specialist.id ? 'primary' : 'default'} aria-pressed={selectedId === specialist.id} onClick={() => onSelect(selectedId === specialist.id ? '' : specialist.id)} />)}
      </Stack>
    </Stack>}
    <Stack spacing={1.5} role="group" aria-label="Filtrar por estado de cita">
      <Typography variant="caption" sx={{ fontWeight: 600 }}>Estados de la cita</Typography>
      <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center', rowGap: 1.5 }}>
      <Chip size="small" label="Todos los estados" aria-pressed={statuses.length === keys.length} variant="outlined" onClick={() => onStatusesChange(keys)} />
      <Chip size="small" label="Ninguno" aria-pressed={!statuses.length} variant="outlined" onClick={() => onStatusesChange([])} />
      {keys.map((status) => {
        const active = statuses.includes(status)
        return <Chip key={status} size="small" label={APPOINTMENT_STATUS_LABELS[status]} clickable aria-pressed={active} icon={active ? <CheckIcon /> : undefined}
          onClick={() => onStatusesChange(active ? statuses.filter((item) => item !== status) : [...statuses, status])}
          variant={active ? 'filled' : 'outlined'} sx={(theme) => ({ bgcolor: active ? colors[status] : 'background.paper', borderColor: colors[status], color: active ? theme.palette.getContrastText(colors[status]) : 'text.primary', '& .MuiChip-icon': { color: 'inherit' } })} />
      })}
      </Stack>
    </Stack>
  </Stack>
}
