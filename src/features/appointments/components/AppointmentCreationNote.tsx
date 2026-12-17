import { Controller, type Control } from 'react-hook-form'
import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material'
import type { AppointmentFormValues } from '../schemas/appointment-form.schema'

export function AppointmentCreationNote({ control, disabled }: { control: Control<AppointmentFormValues>; disabled: boolean }) {
  return <Stack spacing={1} sx={{ mt: 3 }}>
    <Controller name="privateNote" control={control} render={({ field, fieldState }) => <TextField {...field} disabled={disabled} label="Nota privada (opcional)" multiline minRows={3}
      error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Solo tú puedes verla, salvo que la compartas con el especialista.'} />} />
    <Controller name="sharePrivateNote" control={control} render={({ field }) => <FormControlLabel label="Compartir la nota con el especialista asignado" control={<Checkbox checked={field.value} onChange={field.onChange} disabled={disabled} />} />} />
  </Stack>
}
