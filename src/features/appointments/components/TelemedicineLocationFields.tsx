import { Controller, type Control } from 'react-hook-form'
import { Grid, TextField, Typography } from '@mui/material'
import type { AppointmentFormValues } from '../schemas/appointment-form.schema'

export function TelemedicineLocationFields({ control }: { control: Control<AppointmentFormValues> }) {
  return <>
    <Grid size={12}><Typography variant="body2" color="text.secondary">Ubicación del paciente durante la cita</Typography></Grid>
    {([
      ['telemedicineCountry', 'País'], ['telemedicineState', 'Estado / provincia'], ['telemedicineCity', 'Ciudad'],
    ] as const).map(([name, label]) => <Grid key={name} size={{ xs: 12, sm: 4 }}>
      <Controller name={name} control={control} render={({ field, fieldState }) => <TextField {...field} label={label} fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} />} />
    </Grid>)}
  </>
}
