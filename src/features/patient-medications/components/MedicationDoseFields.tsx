import { Controller, type Control } from 'react-hook-form'
import { Grid, TextField } from '@mui/material'
import { DateInput } from '@/components/ui/DateInput'
import { MedicationFrequencyField } from './MedicationFrequencyField'
import type { MedicationFormValues } from '../schemas/medication-form.schema'
export function MedicationDoseFields({ control }: { control: Control<MedicationFormValues> }) {
  return <>
    {([{ name: 'dose', label: 'Dosis' }, { name: 'frequency', label: 'Frecuencia' }, { name: 'duration', label: 'Duración' }, { name: 'quantity', label: 'Cantidad' }] as const).map(({ name, label }) => <Grid key={name} size={{ xs: 12, sm: 6 }}>
      <Controller name={name} control={control} render={({ field }) => name === 'frequency' ? <MedicationFrequencyField value={field.value ?? ''} onChange={field.onChange} /> : <TextField {...field} value={field.value ?? ''} label={label} />} />
    </Grid>)}
    <Grid size={{ xs: 12, sm: 6 }}><Controller name="startAt" control={control} render={({ field, fieldState }) => <DateInput {...field} value={field.value ?? ''} label="Desde" error={!!fieldState.error} helperText={fieldState.error?.message} />} /></Grid>
  </>
}
