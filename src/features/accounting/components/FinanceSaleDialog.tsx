import { NumberTextField } from '@/components/ui/NumberTextField'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useFinanceCatalogs, useFinanceMutation } from '../hooks/useFinance'
import { createFinanceSale } from '../services/finance.service'

const schema = z.object({ catalogId: z.number().int().positive('Selecciona un producto o servicio.'), totalUsd: z.number().finite().min(0).max(99999999.99).multipleOf(0.01) })
export function FinanceSaleDialog({ onClose }: { onClose: () => void }) {
  const query = useFinanceCatalogs()
  const save = useFinanceMutation(createFinanceSale, 'Venta creada; ya puedes registrar su pago en USD o Bs', onClose)
  const { control, handleSubmit, setValue } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { catalogId: 0, totalUsd: 0 } })
  const items = query.data?.filter((c) => c.active && ['product', 'service'].includes(c.kind)) ?? []
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>Nueva venta de producto / servicio</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      {query.isError && <Alert severity="error">No se pudo cargar el catálogo. <Button onClick={() => void query.refetch()}>Reintentar</Button></Alert>}
      {!query.isLoading && !items.length && <Alert severity="info">Agrega productos o servicios en Catálogos → Contabilidad.</Alert>}
      <Controller name="catalogId" control={control} render={({ field, fieldState }) => <TextField {...field} select label="Producto / servicio" value={field.value || ''} onChange={(e) => {
        const id = Number(e.target.value); field.onChange(id); setValue('totalUsd', items.find((c) => c.id === id)?.amount ?? 0)
      }} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending || query.isLoading}>
        {items.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
      </TextField>} />
      <Controller name="totalUsd" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Precio de esta venta (USD)" onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Ajustable para esta venta. Después podrás abonar en USD, Bs o ambas monedas.'} disabled={save.isPending} />} />
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} disabled={query.isError || !items.length} onClick={handleSubmit((v) => save.mutate(v))}>Crear venta</AppButton></DialogActions>
  </Dialog>
}
