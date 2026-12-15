import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Chip, Paper, Stack, TextField, Typography, useTheme } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { APPOINTMENT_STATUS_LABELS } from '@/features/appointments'
import { AppButton } from '@/components/AppButton'
import { useCalendarColors, useSaveCalendarColors, DEFAULT_CALENDAR_COLORS } from '@/features/workflow-settings'
import { APPOINTMENT_STATES, type CalendarColors } from '@/features/workflow-settings'
import { calendarColorsSchema } from '@/features/workflow-settings'
export function CalendarColorsSettings() {
  const query = useCalendarColors()
  return <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
    <CalendarColorsForm key={JSON.stringify(query.data)} colors={query.data ?? DEFAULT_CALENDAR_COLORS} />
  </QueryBoundary>
}
function CalendarColorsForm({ colors }: { colors: CalendarColors }) {
  const save = useSaveCalendarColors()
  const theme = useTheme()
  const { control, handleSubmit, reset } = useForm<CalendarColors>({ resolver: zodResolver(calendarColorsSchema), defaultValues: colors })
  return <Stack component="form" onSubmit={handleSubmit((values) => save.mutate(values))} spacing={2}>
    <Typography variant="h2">Colores de mi calendario</Typography>
    <Typography color="text.secondary">Personaliza cada estado. Estos colores se aplican solo a tu cuenta, en el calendario y en la agenda móvil.</Typography>
    {APPOINTMENT_STATES.map((status) => <Controller key={status} name={status} control={control} render={({ field, fieldState }) => <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
        <TextField {...field} type="color" label={APPOINTMENT_STATUS_LABELS[status]} error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ inputLabel: { shrink: true } }} sx={{ width: { xs: '100%', sm: 250 } }} />
        <Chip label={APPOINTMENT_STATUS_LABELS[status]} sx={{ bgcolor: field.value, color: theme.palette.getContrastText(field.value), alignSelf: { xs: 'flex-start', sm: 'center' } }} />
      </Stack>
    </Paper>} />)}
    <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}><Button onClick={() => reset(DEFAULT_CALENDAR_COLORS)} disabled={save.isPending}>Restablecer colores</Button><AppButton type="submit" variant="contained" loading={save.isPending}>Guardar mis colores</AppButton></Stack>
  </Stack>
}
