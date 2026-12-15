import { Chip, Stack, Typography } from '@mui/material'
import type { SpecialistLookup } from '@/features/identity'
import { useCalendarColors, DEFAULT_CALENDAR_COLORS } from '@/features/workflow-settings'
import { APPOINTMENT_STATUS_LABELS } from '../../utils/appointment-helpers'
import type { AppointmentStatus } from '../../types'
type Props = { specialists: SpecialistLookup[]; selectedId: number | ''; onSelect: (id: number | '') => void }
export function SpecialistLegend({ specialists, selectedId, onSelect }: Props) {
  const { data: saved } = useCalendarColors()
  const colors = saved ?? DEFAULT_CALENDAR_COLORS
  return <Stack spacing={1.5} sx={{ mb: 2 }}>
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
      <Typography variant="caption" color="text.secondary">Especialista</Typography>
      {specialists.map((specialist) => <Chip key={specialist.id} label={`${specialist.name} ${specialist.lastName}`} variant={selectedId === specialist.id ? 'filled' : 'outlined'} color={selectedId === specialist.id ? 'primary' : 'default'} onClick={() => onSelect(selectedId === specialist.id ? '' : specialist.id)} />)}
    </Stack>
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }} aria-label="Colores por estado de cita">
      {(Object.keys(colors) as AppointmentStatus[]).map((status) => <Chip key={status} size="small" label={APPOINTMENT_STATUS_LABELS[status]} sx={(theme) => ({ bgcolor: colors[status], color: theme.palette.getContrastText(colors[status]) })} />)}
    </Stack>
  </Stack>
}
