import { Controller, useWatch, type Control } from 'react-hook-form'
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material'
import { useAppointmentTypes } from '@/features/catalogs'
import type { AppointmentFormValues } from '../schemas/appointment-form.schema'

export function AppointmentTypeField({ control }: { control: Control<AppointmentFormValues> }) {
  const query = useAppointmentTypes('appointments')
  const current = useWatch({ control, name: 'appointmentTypeId' })
  return <Stack spacing={1}>
    {query.isError && <Alert severity="error">No se pudieron cargar los tipos. <Button onClick={() => void query.refetch()}>Reintentar</Button></Alert>}
    <Controller name="appointmentTypeId" control={control} render={({ field, fieldState }) => <TextField
      select label="Tipo de cita" {...field} value={field.value || ''} onChange={(e) => field.onChange(Number(e.target.value))}
      disabled={query.isLoading || query.isError} error={!!fieldState.error} helperText={fieldState.error?.message} fullWidth>
      <MenuItem value="" disabled>{query.isLoading ? 'Cargando tipos…' : 'Selecciona un tipo de cita'}</MenuItem>
      {query.data?.filter((item) => item.active || item.id === current).map((item) => <MenuItem key={item.id} value={item.id}>{item.name}{!item.active ? ' (inactivo)' : ''}</MenuItem>)}
    </TextField>} />
  </Stack>
}
