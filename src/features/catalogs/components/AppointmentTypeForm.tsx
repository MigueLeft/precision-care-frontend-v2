import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useSaveAppointmentType } from '../hooks/useAppointmentTypes'
import type { AppointmentTypeCatalog } from '../services/appointment-types.service'

const schema = z.object({ name: z.string().trim().min(1, 'Ingresa el nombre.').max(100), active: z.boolean() })
type Props = { item: AppointmentTypeCatalog | null; onClose: () => void }
export function AppointmentTypeForm({ item, onClose }: Props) {
  const save = useSaveAppointmentType(onClose)
  const { control, handleSubmit } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: item ?? { name: '', active: true } })
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{item ? 'Editar tipo de cita' : 'Nuevo tipo de cita'}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Controller name="name" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nombre" fullWidth error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      <Controller name="active" control={control} render={({ field }) => <FormControlLabel label="Activo" control={<Checkbox checked={field.value} onChange={field.onChange} disabled={save.isPending} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} onClick={handleSubmit((payload) => save.mutate({ id: item?.id, payload }))}>Guardar</AppButton></DialogActions>
  </Dialog>
}
