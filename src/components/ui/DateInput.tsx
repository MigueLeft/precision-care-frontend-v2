import { useId, useState } from 'react'
import { IconButton, InputAdornment, Popover, TextField } from '@mui/material'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import { DateInputPanel } from './date-time/DateInputPanel'
import { formatInputDate } from './date-time/date-input-format'
import type { DateInputProps } from './date-time/types'
export function DateInput({ value, onChange, type = 'date', min, max, minuteStep = 5, allowPartial = false, disabled, slotProps, ...props }: DateInputProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const id = useId()
  const inputProps = typeof slotProps?.input === 'object' ? slotProps.input : {}
  const htmlProps = typeof slotProps?.htmlInput === 'object' ? slotProps.htmlInput : {}
  const blocked = disabled || inputProps.readOnly
  const open = (element: HTMLElement) => { if (!blocked) setAnchor(element) }
  return <>
    <TextField {...props} disabled={disabled} value={formatInputDate(value ?? '', type)}
      onClick={(event) => open(event.currentTarget)}
      onKeyDown={(event) => { if (['Enter', ' ', 'ArrowDown'].includes(event.key) && !blocked) { event.preventDefault(); open(event.currentTarget) } }}
      slotProps={{ ...slotProps, inputLabel: { shrink: true }, input: { ...inputProps, readOnly: true,
        endAdornment: <InputAdornment position="end"><IconButton size="small" disabled={blocked} aria-label={`Elegir ${typeof props.label === 'string' ? props.label.toLowerCase() : type === 'time' ? 'hora' : 'fecha'}`} onClick={(event) => open(event.currentTarget)} tabIndex={-1}>{type === 'time' ? <AccessTimeOutlinedIcon fontSize="small" /> : <CalendarTodayOutlinedIcon fontSize="small" />}</IconButton></InputAdornment> },
        htmlInput: { ...htmlProps, 'aria-haspopup': 'dialog', 'aria-expanded': !!anchor, 'aria-controls': anchor ? id : undefined } }} />
    <Popover open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{ paper: { id, role: 'dialog', 'aria-label': typeof props.label === 'string' ? props.label : type === 'time' ? 'Seleccionar hora' : 'Seleccionar fecha' } }}>
      {anchor && <DateInputPanel value={value ?? ''} type={type} min={min ?? ('min' in htmlProps && typeof htmlProps.min === 'string' ? htmlProps.min : undefined)} max={max ?? ('max' in htmlProps && typeof htmlProps.max === 'string' ? htmlProps.max : undefined)} minuteStep={minuteStep} allowPartial={allowPartial} onChange={onChange} onClose={() => setAnchor(null)} />}
    </Popover>
  </>
}
