import { NumberTextField } from '@/components/ui/NumberTextField'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useSaveAccountingCatalog } from '../../hooks/useAccountingCatalog'
import { catalogItemSchema } from '../../schemas/accounting-catalog.schema'
import type { AccountingCatalogItem, AccountingCatalogKind, AccountingCatalogPayload } from '../../types/catalog'
import { ACCOUNTING_KIND_LABELS } from '../../types/catalog'

type Props = { kind: AccountingCatalogKind; item?: AccountingCatalogItem; onClose: () => void }
export function AccountingCatalogDialog({ kind, item, onClose }: Props) {
  const mutation = useSaveAccountingCatalog(onClose)
  const { control, handleSubmit } = useForm<AccountingCatalogPayload>({ resolver: zodResolver(catalogItemSchema),
    defaultValues: { name: item?.name ?? '', unitAmount: item?.unitAmount ?? 0, active: item?.active ?? true, kind } })
  const submit = handleSubmit((payload) => mutation.mutate({ id: item?.id, payload }))
  return <Dialog open fullWidth maxWidth="sm" onClose={mutation.isPending ? undefined : onClose}>
    <DialogTitle>{item ? 'Editar' : 'Crear'} {ACCOUNTING_KIND_LABELS[kind].toLowerCase()}</DialogTitle>
    <form onSubmit={submit}>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <Typography color="text.secondary">Define el precio en USD. Guardar el catálogo no registra un cobro ni un gasto.</Typography>
        <Controller name="name" control={control} render={({ field, fieldState }) => <TextField {...field} label="Nombre" required disabled={mutation.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} fullWidth />} />
        <Controller name="unitAmount" control={control} render={({ field, fieldState }) => <NumberTextField {...field} onChange={(event) => field.onChange(event.target.value === '' ? '' : Number(event.target.value))} label="Monto unitario (USD)" required disabled={mutation.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ htmlInput: { min: 0, max: 99999999.99, step: 0.01 } }} fullWidth />} />
        <Controller name="active" control={control} render={({ field }) => <FormControlLabel label="Disponible para nuevos movimientos" control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} disabled={mutation.isPending} />} />} />
      </Stack></DialogContent>
      <DialogActions><Button onClick={onClose} disabled={mutation.isPending}>Cancelar</Button><AppButton type="submit" variant="contained" loading={mutation.isPending}>Guardar</AppButton></DialogActions>
    </form>
  </Dialog>
}
