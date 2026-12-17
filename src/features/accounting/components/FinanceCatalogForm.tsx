import { NumberTextField } from '@/components/ui/NumberTextField'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { saveFinanceCatalog } from '../services/finance.service'
import { useFinanceMutation } from '../hooks/useFinance'
import type { FinanceCatalog, FinanceCatalogKind, FinanceCatalogPayload } from '../types/finance'

const schema = z.object({ name: z.string().trim().min(1, 'Ingresa un nombre.').max(150), amount: z.number().finite().min(0).max(99999999.99).multipleOf(0.000001), effectiveDate: z.string(), active: z.boolean() })
type Props = { kind: FinanceCatalogKind; item: FinanceCatalog | null; onClose: () => void }
export function FinanceCatalogForm({ kind, item, onClose }: Props) {
  const rate = kind === 'exchange_rate'
  const { control, handleSubmit, setError } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: item?.name ?? '', amount: item?.amount ?? 0, effectiveDate: item?.effectiveDate ?? '', active: item?.active ?? true } })
  const save = useFinanceMutation((payload: FinanceCatalogPayload) => saveFinanceCatalog(item?.id, payload), 'Concepto guardado', onClose)
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{item ? 'Editar concepto' : 'Agregar concepto'}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Controller name="name" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nombre" error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      <Controller name="amount" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label={rate ? 'Tasa (Bs por USD)' : 'Precio de referencia (USD)'} onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      {rate && <Controller name="effectiveDate" control={control} render={({ field, fieldState }) => <TextField {...field} type="date" label="Fecha de la tasa" slotProps={{ inputLabel: { shrink: true } }} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />}
      <Controller name="active" control={control} render={({ field }) => <FormControlLabel label="Activo" control={<Checkbox checked={field.value} onChange={field.onChange} disabled={save.isPending} />} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} onClick={handleSubmit((v) => {
      if (rate && (!z.iso.date().safeParse(v.effectiveDate).success || v.amount <= 0)) { setError('effectiveDate', { message: 'Indica una fecha válida y una tasa positiva.' }); return }
      save.mutate({ ...v, kind, effectiveDate: v.effectiveDate || null })
    })}>Guardar</AppButton></DialogActions>
  </Dialog>
}
