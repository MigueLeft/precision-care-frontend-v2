import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton, Stack, Switch, TextField, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import { AppButton } from '@/components/AppButton'
import { useSavePendingTemplate } from '@/features/workflow-settings'
import { pendingTemplateSchema, type PendingTemplateValues } from '@/features/workflow-settings'
import type { PendingTemplate } from '@/features/workflow-settings'
type Props = { template?: PendingTemplate; onClose: () => void }
export function PendingTemplateDialog({ template, onClose }: Props) {
  const save = useSavePendingTemplate(onClose)
  const { control, handleSubmit, formState: { errors } } = useForm<PendingTemplateValues>({ resolver: zodResolver(pendingTemplateSchema), defaultValues: template ?? { name: '', active: true, items: [{ code: '', label: '' }] } })
  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{template ? 'Editar grupo de pendientes' : 'Crear grupo de pendientes'}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Controller name="name" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nombre del grupo" placeholder="Hoja Blanca" error={!!fieldState.error} helperText={fieldState.error?.message} fullWidth />} />
      <Controller name="active" control={control} render={({ field }) => <FormControlLabel label="Grupo activo" control={<Switch checked={field.value} onChange={field.onChange} />} />} />
      <Typography color="text.secondary">Define las nomenclaturas y su descripción. Los cambios se aplican a nuevas consultas; los pendientes ya registrados conservan su texto.</Typography>
      {fields.map((item, index) => <Stack key={item.id} direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'flex-start' } }}>
        <Controller name={`items.${index}.code`} control={control} render={({ field, fieldState }) => <TextField {...field} label="Nomenclatura" placeholder="ECO" error={!!fieldState.error} helperText={fieldState.error?.message} sx={{ width: { xs: '100%', sm: 150 } }} />} />
        <Controller name={`items.${index}.label`} control={control} render={({ field, fieldState }) => <TextField {...field} label="Descripción" placeholder="Ecocardiograma" error={!!fieldState.error} helperText={fieldState.error?.message} sx={{ flex: 1 }} />} />
        <IconButton aria-label={`Quitar opción ${index + 1}`} onClick={() => remove(index)} disabled={fields.length === 1 || save.isPending}><CloseIcon /></IconButton>
      </Stack>)}
      {errors.items?.root?.message && <Typography color="error">{errors.items.root.message}</Typography>}
      {errors.items?.message && <Typography color="error">{errors.items.message}</Typography>}
      <Button onClick={() => append({ code: '', label: '' })} disabled={fields.length >= 50 || save.isPending} sx={{ alignSelf: 'flex-start' }}>Agregar check</Button>
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton loading={save.isPending} variant="contained" onClick={handleSubmit((input) => save.mutate({ input, id: template?.id }))}>Guardar grupo</AppButton></DialogActions>
  </Dialog>
}
