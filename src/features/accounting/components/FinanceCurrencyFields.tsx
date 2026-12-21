import { Controller, type UseFormReturn } from 'react-hook-form'
import { NumberTextField } from '@/components/ui/NumberTextField'
import { MenuItem, Stack, TextField, Typography } from '@mui/material'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import { useFinanceCurrency } from '../hooks/useFinanceCurrency'
import { paymentEquivalent, roundMoney } from '../hooks/useFinancePaymentForm'
import { formatAmount } from '../utils/accounting-format'

type Method = { id: number; name: string; active: boolean; requiresReference?: boolean }
type Props = { form: UseFormReturn<FinancePaymentFormValues>; disabled: boolean; balance?: number | null; methods: Method[]; settlement?: boolean }
export function FinanceCurrencyFields({ form, disabled, balance, methods, settlement = false }: Props) {
  const state = useFinanceCurrency(form, settlement ? balance : undefined)
  const v = form.getValues()
  const equivalent = paymentEquivalent(v)
  const needsReference = methods.some(m => m.requiresReference &&
    ((v.usdAmount > 0 && m.id === v.usdPaymentMethodId) || (v.bsAmount > 0 && m.id === v.bsPaymentMethodId)))
  const numeric = (name: 'usdAmount' | 'bsAmount' | 'bsEquivalentUsd', label: string, locked = false) =>
    <Controller name={name} control={form.control} render={({ field, fieldState }) =>
      <NumberTextField {...field} label={label} onChange={e => state.amount(name, Number(e.target.value))}
        error={!!fieldState.error} helperText={fieldState.error?.message} disabled={disabled || locked}
        slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />} />
  const method = (name: 'usdPaymentMethodId' | 'bsPaymentMethodId', label: string) =>
    <Controller name={name} control={form.control} render={({ field, fieldState }) =>
      <TextField {...field} value={field.value ?? ''} select label={label} disabled={disabled}
        onChange={e => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message}>
        <MenuItem value="" disabled>Selecciona un método</MenuItem>
        {!!field.value && !methods.some(m => m.id === field.value) && <MenuItem value={field.value} disabled>Método anterior (selecciona uno activo)</MenuItem>}
        {methods.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
      </TextField>} />
  return <Stack spacing={2}>
    {settlement && <Controller name="settlementMode" control={form.control} render={({ field }) =>
      <TextField {...field} select label="Tipo de pago" disabled={disabled} onChange={e => state.mode(e.target.value as typeof field.value)}>
        <MenuItem value="full">Pagar completo</MenuItem><MenuItem value="partial">Abonar</MenuItem>
      </TextField>} />}
    <Controller name="currency" control={form.control} render={({ field }) =>
      <TextField {...field} select label="Moneda del pago" disabled={disabled} onChange={e => state.currency(e.target.value as typeof field.value)}>
        <MenuItem value="usd">USD</MenuItem><MenuItem value="bs">Bs</MenuItem><MenuItem value="mixed">Mixto: USD y Bs</MenuItem>
      </TextField>} />
    {v.currency !== 'bs' && <Stack spacing={2}>
      {numeric('usdAmount', 'USD recibidos', state.full && v.currency === 'usd')}
      {method('usdPaymentMethodId', 'Método de pago en USD')}
    </Stack>}
    {v.currency !== 'usd' && <Stack spacing={2}>
      {numeric('bsEquivalentUsd', 'Monto USD a convertir en Bs', state.full)}
      <Controller name="rate" control={form.control} render={({ field, fieldState }) =>
        <NumberTextField {...field} value={field.value ?? ''} label="Tasa aplicada (Bs por USD)"
          onChange={e => state.rate(e.target.value === '' ? null : Number(e.target.value))} disabled={disabled}
          error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Tasa manual guardada en este movimiento.'}
          slotProps={{ htmlInput: { min: 0, step: '0.000001' } }} />} />
      {numeric('bsAmount', 'Bs recibidos', state.full)}
      {method('bsPaymentMethodId', 'Método de pago en Bs')}
    </Stack>}
    {(needsReference || v.paymentReference) && <Controller name="paymentReference" control={form.control} render={({ field, fieldState }) =>
      <TextField {...field} value={field.value ?? ''} label="Referencia o comprobante" required={needsReference} disabled={disabled}
        error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Indica las referencias de los métodos utilizados.'} />} />}
    <Typography sx={{ fontWeight: 600 }}>Total del pago: {formatAmount(equivalent)} USD</Typography>
    {balance != null && <Typography color={roundMoney(balance - equivalent) < 0 ? 'error' : 'text.secondary'}>
      Saldo después del pago: {formatAmount(roundMoney(balance - equivalent))} USD
    </Typography>}
  </Stack>
}
