import { Controller, type Control } from 'react-hook-form'
import { Stack, TextField, Typography } from '@mui/material'
import type { DiagnosisDuration } from '../../../utils/diagnosis-duration'

type Props = { control: Control<DiagnosisDuration>; onChange: (key: keyof DiagnosisDuration, value: number) => void }
const FIELDS = [
  { name: 'years', label: 'Años', max: 150 },
  { name: 'months', label: 'Meses', max: 11 },
  { name: 'days', label: 'Días', max: 31 },
  { name: 'hours', label: 'Horas', max: 23 },
] as const
export function DiagnosisDurationFields({ control, onChange }: Props) {
  return <Stack spacing={1}>
    <Typography variant="body2">Tiempo desde el diagnóstico</Typography>
    <Stack direction="row" spacing={1}>
      {FIELDS.map(({ name, label, max }) => <Controller key={name} name={name} control={control}
        rules={{ required: 'Requerido', min: { value: 0, message: 'Mínimo 0' }, max: { value: max, message: `Máximo ${max}` }, validate: (value) => Number.isInteger(value) || 'Usa enteros' }}
        render={({ field, fieldState }) => <TextField {...field} type="number" size="small" label={label} fullWidth
          onChange={(event) => { const value = event.target.value === '' ? Number.NaN : Number(event.target.value); field.onChange(value); onChange(name, value) }}
          value={Number.isFinite(field.value) ? field.value : ''} error={!!fieldState.error} helperText={fieldState.error?.message}
          slotProps={{ htmlInput: { min: 0, max, step: 1 } }} />}
      />)}
    </Stack>
    <Typography variant="caption" color="text.secondary">Antigüedad al inicio de esta consulta. Cero en todos los campos indica un diagnóstico de esta consulta.</Typography>
  </Stack>
}
