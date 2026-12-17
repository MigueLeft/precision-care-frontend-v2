import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField, Typography } from '@mui/material'
import { useSpecialistsLookup } from '@/features/identity'
import { AppButton } from '@/components/AppButton'
import { useSaveAppointmentType } from '../hooks/useAppointmentTypes'
import type { AppointmentTypeCatalog } from '../services/appointment-types.service'

const schema = z.object({ name: z.string().trim().min(1, 'Ingresa el nombre.').max(100), active: z.boolean(), specialistIds: z.array(z.number().int().positive()).min(1, 'Selecciona al menos un especialista.') })
type Props = { item: AppointmentTypeCatalog | null; onClose: () => void }
export function AppointmentTypeForm({ item, onClose }: Props) {
  const save = useSaveAppointmentType(onClose)
  const specialists = useSpecialistsLookup()
  const { control, handleSubmit } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: item ?? { name: '', active: true, specialistIds: [] } })
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{item ? 'Editar tipo de cita' : 'Nuevo tipo de cita'}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Controller name="name" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nombre" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      <Typography sx={{ fontWeight: 600 }}>Especialistas que ofrecen este tipo de cita</Typography>
      {specialists.isError && <Alert severity="error">No se pudieron cargar los especialistas. <Button onClick={() => void specialists.refetch()}>Reintentar</Button></Alert>}
      <Controller name="specialistIds" control={control} render={({ field, fieldState }) => <Stack spacing={0.5}>
        <Stack sx={{ maxHeight: 260, overflowY: 'auto' }}>{specialists.data?.filter((s) => s.active || item?.specialistIds.includes(s.id)).map((s) => <FormControlLabel key={s.id} label={`${s.name} ${s.lastName}${s.active ? '' : ' (inactivo)'}`}
          control={<Checkbox disabled={save.isPending} checked={field.value.includes(s.id)} onChange={(_, checked) => field.onChange(checked ? [...field.value, s.id] : field.value.filter((id) => id !== s.id))} />} />)}</Stack>
        {fieldState.error && <Typography color="error" variant="caption">{fieldState.error.message}</Typography>}
      </Stack>} />
      <Controller name="active" control={control} render={({ field }) => <FormControlLabel label="Activo" control={<Checkbox checked={field.value} onChange={field.onChange} disabled={save.isPending} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} disabled={specialists.isLoading || specialists.isError} onClick={handleSubmit((payload) => save.mutate({ id: item?.id, payload }))}>Guardar</AppButton></DialogActions>
  </Dialog>
}
