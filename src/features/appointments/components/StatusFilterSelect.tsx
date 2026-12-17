import { Autocomplete, TextField } from '@mui/material'
import { CompactSelectedValues } from '@/components/ui/CompactSelectedValues'
import { APPOINTMENT_STATUS_LABELS } from '../utils/appointment-helpers'
import type { AppointmentStatus } from '../types'

const STATUS_KEYS: AppointmentStatus[] = [
  'scheduled',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled_by_patient',
  'cancelled_by_clinic',
  'no_show',
  'rescheduled_by_patient',
  'rescheduled_by_clinic',
]

type StatusFilterSelectProps = {
  value: AppointmentStatus[]
  onChange: (statuses: AppointmentStatus[]) => void
}

// El campo mantiene su altura; el desplegable permite marcar y desmarcar estados.
export function StatusFilterSelect({ value, onChange }: StatusFilterSelectProps) {
  return (
    <Autocomplete
      multiple
      filterSelectedOptions
      disableCloseOnSelect
      options={STATUS_KEYS}
      value={value}
      onChange={(_event, statuses) => onChange(statuses)}
      getOptionLabel={(status) => APPOINTMENT_STATUS_LABELS[status]}
      renderValue={(items, getItemProps) => <CompactSelectedValues labels={items.map((status) => APPOINTMENT_STATUS_LABELS[status])} getItemProps={getItemProps} />}
      renderInput={(params) => <TextField {...params} label="Estado" placeholder={value.length === 0 ? 'Todos' : undefined} />}
      sx={{ width: 220 }}
    />
  )
}
