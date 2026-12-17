import { useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { Button, Divider, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { DigitalClock } from '@mui/x-date-pickers/DigitalClock'
import { dateFormat, datePrecision, parseInputDate } from './date-input-format'
import type { DatePrecision } from './types'
type Props = { value: string; type: string; min?: string; max?: string; minuteStep: number; allowPartial: boolean; onChange: (value: string) => void; onClose: () => void }
export function DateInputPanel({ value, type, min, max, minuteStep, allowPartial, onChange, onClose }: Props) {
  const parsed = parseInputDate(value, type)
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(type === 'time' ? null : parsed)
  const [selectedTime, setSelectedTime] = useState<Dayjs | null>(type === 'date' ? null : parsed)
  const [precision, setPrecision] = useState<DatePrecision>(allowPartial && !value ? 'year' : datePrecision(value))
  const commit = (next: string) => { onChange(next); onClose() }
  const dateTime = type === 'datetime-local'
  function selectDate(next: Dayjs | null, state?: string) {
    setSelectedDate(next)
    if (!dateTime && next && state === 'finish') commit(next.format(dateFormat(allowPartial ? precision : 'day')))
  }
  function selectTime(next: Dayjs | null) {
    setSelectedTime(next)
    if (!dateTime && next) commit(next.format('HH:mm'))
  }
  return <Stack spacing={1} sx={{ p: 1, width: 'fit-content', maxHeight: '80dvh', overflowY: 'auto', maxWidth: 'calc(100vw - 32px)' }}>
    {allowPartial && <ToggleButtonGroup exclusive size="small" value={precision} onChange={(_, next: DatePrecision | null) => next && setPrecision(next)} aria-label="Precisión de la fecha">
      <ToggleButton value="year">Solo año</ToggleButton><ToggleButton value="month">Mes y año</ToggleButton><ToggleButton value="day">Fecha completa</ToggleButton>
    </ToggleButtonGroup>}
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: 'flex-start' }}>
      {type !== 'time' && <DateCalendar key={precision} value={selectedDate} onChange={selectDate} reduceAnimations
        sx={{ width: 296, height: 'auto', maxHeight: 'none', maxWidth: '100%', margin: 0, '& .MuiDayCalendar-slideTransition': { minHeight: 0 }, '& .MuiYearCalendar-root': { width: '100%', height: 'auto', maxHeight: 256 }, '& .MuiMonthCalendar-root': { width: '100%' }, '& .MuiDayCalendar-header, & .MuiDayCalendar-weekContainer': { justifyContent: 'space-evenly' }, '& .MuiDayCalendar-weekDayLabel': { width: 32, margin: 0 }, '& .MuiPickerDay-root': { '--PickerDay-size': '32px', '--PickerDay-horizontalMargin': '0px' } }}
        views={allowPartial ? precision === 'year' ? ['year'] : precision === 'month' ? ['year', 'month'] : ['year', 'month', 'day'] : ['year', 'month', 'day']}
        openTo={allowPartial ? precision === 'year' ? 'year' : precision === 'month' ? 'month' : 'day' : 'day'}
        minDate={min ? dayjs(min.slice(0, 10)) : undefined} maxDate={max ? dayjs(max.slice(0, 10)) : undefined} />}
      {type !== 'date' && <Stack spacing={1} sx={{ width: 152, maxWidth: '100%', flexShrink: 0 }}>
        {dateTime && <Typography variant="caption" sx={{ px: 1 }}>Hora</Typography>}
        <DigitalClock value={selectedTime} onChange={selectTime} timeStep={minuteStep} ampm
          minTime={type === 'time' && min ? parseInputDate(min, 'time') ?? undefined : undefined}
          maxTime={type === 'time' && max ? parseInputDate(max, 'time') ?? undefined : undefined} sx={{ width: '100%', height: 'auto', minHeight: 0, maxHeight: 240, '& .MuiDigitalClock-item': { minHeight: 36, py: 0.75 } }} />
      </Stack>}
    </Stack>
    <Divider />
    <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', '& .MuiButton-root': { minWidth: 0, px: 1.25, py: 0.75 } }}>
      <Button size="small" onClick={() => commit('')}>Limpiar</Button>
      {dateTime ? <Button size="small" variant="contained" disabled={!selectedDate || !selectedTime} onClick={() => selectedDate && selectedTime && commit(`${selectedDate.format('YYYY-MM-DD')}T${selectedTime.format('HH:mm')}`)}>Aplicar</Button> : <Button size="small" onClick={onClose}>Cerrar</Button>}
    </Stack>
  </Stack>
}
