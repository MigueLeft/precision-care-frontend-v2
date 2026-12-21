import { Controller, useFieldArray, useWatch, type UseFormReturn } from 'react-hook-form'
import { NumberTextField } from '@/components/ui/NumberTextField'
import { Alert, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinanceCatalog, FinanceCheckoutContext } from '../types/finance'
import { formatAmount } from '../utils/accounting-format'
import { roundMoney } from '../hooks/useFinancePaymentForm'

type Props = { form: UseFormReturn<FinancePaymentFormValues>; context: FinanceCheckoutContext; catalogs: FinanceCatalog[]; disabled: boolean }
export function FinanceCheckoutItems({ form, context, catalogs, disabled }: Props) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' })
  const items = useWatch({ control: form.control, name: 'items' })
  const options = catalogs.filter(c => c.active && (c.kind === 'product' || c.kind === 'service'))
  const additional = roundMoney(items.reduce((sum, i) => sum + i.quantity * i.unitPriceUsd, 0))
  return <Stack spacing={2}>
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography sx={{ fontWeight: 600 }}>{context.concept}</Typography>
      <Typography variant="body2">Importe base: {formatAmount(context.baseTotalUsd)} USD</Typography>
      {context.items.map(item => <Typography key={item.id} variant="body2">
        {item.quantity} × {item.name} · {formatAmount(item.unitPriceUsd * item.quantity)} USD · Registrado
      </Typography>)}
      <Typography variant="body2">Cobrado anteriormente: {formatAmount(context.collectedUsd)} USD</Typography>
      <Typography sx={{ fontWeight: 600 }}>Saldo actual: {formatAmount(context.balanceUsd)} USD</Typography>
    </Paper>
    <Controller name="concept" control={form.control} render={({ field, fieldState }) =>
      <TextField {...field} label="Concepto del pago" disabled={disabled} error={!!fieldState.error} helperText={fieldState.error?.message} />} />
    <TextField select label="Agregar producto o servicio" value="" disabled={disabled || fields.length >= 100 || !options.length}
      onChange={e => {
        const item = options.find(c => c.id === Number(e.target.value))
        if (item) append({ catalogId: item.id, quantity: 1, unitPriceUsd: roundMoney(item.amount) })
      }}>
      <MenuItem value="" disabled>Selecciona un concepto adicional</MenuItem>
      {options.map(item => <MenuItem key={item.id} value={item.id}>{item.name} · {formatAmount(item.amount)} USD</MenuItem>)}
    </TextField>
    {!options.length && <Alert severity="info">No hay productos o servicios activos. Puedes continuar con la cuenta actual.</Alert>}
    {fields.map((item, index) => <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography sx={{ fontWeight: 600 }}>{catalogs.find(c => c.id === item.catalogId)?.name ?? 'Concepto adicional'}</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Controller name={`items.${index}.quantity`} control={form.control} render={({ field, fieldState }) =>
            <NumberTextField {...field} label="Cantidad" fullWidth disabled={disabled}
              onChange={e => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message}
              slotProps={{ htmlInput: { min: 1, max: 9999, step: 1 } }} />} />
          <Controller name={`items.${index}.unitPriceUsd`} control={form.control} render={({ field, fieldState }) =>
            <NumberTextField {...field} label="Precio unitario USD" fullWidth disabled={disabled}
              onChange={e => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message}
              slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />} />
        </Stack>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="body2">Subtotal: {formatAmount((items[index]?.quantity ?? 0) * (items[index]?.unitPriceUsd ?? 0))} USD</Typography>
          <Button disabled={disabled} onClick={() => remove(index)}>Quitar</Button>
        </Stack>
      </Stack>
    </Paper>)}
    <Typography color="error">{form.formState.errors.items?.root?.message ?? form.formState.errors.items?.message}</Typography>
    <Typography>Adicionales: {formatAmount(additional)} USD</Typography>
    <Typography sx={{ fontWeight: 600 }}>Saldo a pagar: {formatAmount((context.balanceUsd ?? 0) + additional)} USD</Typography>
  </Stack>
}
