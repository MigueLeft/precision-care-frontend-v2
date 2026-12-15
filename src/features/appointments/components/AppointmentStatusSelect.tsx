import { MenuItem, TextField } from '@mui/material'
import type { AppointmentStatus } from '../types'
import { APPOINTMENT_STATUS_LABELS } from '../utils/appointment-helpers'
type Props = {
  label: string
  value?: AppointmentStatus
  options: readonly AppointmentStatus[]
  onChange: (value: string) => void
  onBlur: () => void
  inputRef: (instance: HTMLInputElement | null) => void
  name: string
  error?: string
}
export function AppointmentStatusSelect({ label, value, options, onChange, onBlur, inputRef, name, error }: Props) {
  return <TextField select required fullWidth label={label} value={value ?? ''} onChange={(event) => onChange(event.target.value)} onBlur={onBlur} inputRef={inputRef} name={name} error={!!error} helperText={error}>
    {options.map((status) => <MenuItem key={status} value={status}>{APPOINTMENT_STATUS_LABELS[status]}</MenuItem>)}
  </TextField>
}
