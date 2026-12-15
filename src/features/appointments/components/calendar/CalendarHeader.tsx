import { IconButton, Stack, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { AppButton } from '@/components/AppButton'
import { DateInput } from '@/components/ui/DateInput'
import { calendarTitle, toDateKey, type CalendarView } from '../../utils/calendar-dates'
type Props = { view: Exclude<CalendarView, 'list'>; anchor: Date; count: number; onViewChange: (view: Exclude<CalendarView, 'list'>) => void; onToday: () => void; onNavigate: (direction: 1 | -1) => void; onSelectDate: (date: Date) => void }
export function CalendarHeader({ view, anchor, count, onViewChange, onToday, onNavigate, onSelectDate }: Props) {
  const unit = view === 'month' ? 'Mes' : view === 'day' ? 'Día' : 'Semana'
  return <Stack spacing={1.5}>
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ alignItems: { md: 'center' }, justifyContent: 'space-between' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
        <AppButton variant="outlined" size="small" onClick={onToday}>Hoy</AppButton>
        <Tooltip title={`${unit} anterior`}><IconButton aria-label={`${unit} anterior`} onClick={() => onNavigate(-1)}><ChevronLeftIcon /></IconButton></Tooltip>
        <Tooltip title={`${unit} siguiente`}><IconButton aria-label={`${unit} siguiente`} onClick={() => onNavigate(1)}><ChevronRightIcon /></IconButton></Tooltip>
        <Typography variant="h2" sx={{ textTransform: 'capitalize' }}>{calendarTitle(view, anchor)}</Typography>
      </Stack>
      <ToggleButtonGroup exclusive size="small" value={view} aria-label="Vista del calendario" onChange={(_, next: Exclude<CalendarView, 'list'> | null) => next && onViewChange(next)}>
        <ToggleButton value="day">Día</ToggleButton><ToggleButton value="week">Semana</ToggleButton><ToggleButton value="month">Mes</ToggleButton>
      </ToggleButtonGroup>
    </Stack>
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <DateInput label="Ir a fecha" value={toDateKey(anchor)} onChange={(date) => date && onSelectDate(new Date(`${date}T12:00:00`))} sx={{ width: 180 }} />
      <Typography variant="body2" color="text.secondary">{count} citas visibles</Typography>
    </Stack>
  </Stack>
}
