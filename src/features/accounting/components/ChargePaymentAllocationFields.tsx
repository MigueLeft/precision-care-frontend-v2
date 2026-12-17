import { NumberTextField } from '@/components/ui/NumberTextField'
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'
import { Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material'
import type { ChargePaymentDraft } from '../schemas/charge-payment.schema'
import type { FinanceCatalog } from '../types/finance'
import { calculatePaymentAllocation } from '../utils/payment-allocation'
import { formatAmount } from '../utils/accounting-format'

type Props = { form: UseFormReturn<ChargePaymentDraft>; balance: number; rates: FinanceCatalog[]; disabled: boolean }
export function ChargePaymentAllocationFields({ form, balance, rates, disabled }: Props) {
  const { control, setValue } = form
  const values = useWatch({ control }) as ChargePaymentDraft
  const allocation = calculatePaymentAllocation(values, balance)
  const usesBs = values.currency !== 'usd'
  return <Stack spacing={2}>
    <Controller name="paymentPlan" control={control} render={({ field }) => <TextField {...field} select label="Tipo de pago" disabled={disabled} onChange={(e) => {
      field.onChange(e.target.value); setValue('amountUsd', 0); setValue('usdPart', 0); setValue('overrideBs', null)
    }}><MenuItem value="total">Pagar el saldo completo</MenuItem><MenuItem value="partial">Abono parcial</MenuItem></TextField>} />
    <Controller name="currency" control={control} render={({ field }) => <TextField {...field} select label="Moneda del pago" disabled={disabled} onChange={(e) => {
      field.onChange(e.target.value); setValue('adjustBs', false); setValue('overrideBs', null); setValue('usdPart', 0)
      if (e.target.value === 'usd') { setValue('rate', null); setValue('rateCatalogId', null) }
    }}><MenuItem value="usd">Solo USD</MenuItem><MenuItem value="bs">Solo Bs</MenuItem><MenuItem value="mixed">USD y Bs (mixto)</MenuItem></TextField>} />
    <Controller name="amountUsd" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Monto de este pago (USD)" value={allocation.targetUsd} disabled={disabled}
      onChange={(e) => { field.onChange(Number(e.target.value)); setValue('paymentPlan', 'partial'); setValue('overrideBs', null) }}
      error={!!fieldState.error} helperText={fieldState.error?.message ?? (values.currency === 'bs' ? 'Importe de referencia en USD. El pago se registrará en Bs.' : 'Puedes reducir este monto para registrar un abono y dejar saldo pendiente.')} />} />
    {values.currency === 'mixed' && <Controller name="usdPart" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Parte recibida en USD" disabled={disabled}
      onChange={(e) => { field.onChange(Number(e.target.value)); setValue('overrideBs', null) }} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'El resto de este pago se calculará en Bs.'} />} />}
    {usesBs && <>
      <Controller name="rateCatalogId" control={control} render={({ field }) => <TextField select label="Tasa por fecha" value={field.value ?? 0} disabled={disabled} onChange={(e) => {
        const item = rates.find((r) => r.id === Number(e.target.value))
        field.onChange(item?.id ?? null); setValue('rate', item?.amount ?? null); setValue('overrideBs', null)
      }}><MenuItem value={0}>Tasa manual</MenuItem>{rates.map((r) => <MenuItem key={r.id} value={r.id}>{r.effectiveDate} · {r.name} · {r.amount} Bs/USD</MenuItem>)}</TextField>} />
      <Controller name="rate" control={control} render={({ field, fieldState }) => <NumberTextField {...field} value={field.value ?? ''} label="Tasa aplicada (Bs por USD)" disabled={disabled}
        onChange={(e) => { field.onChange(e.target.value === '' ? null : Number(e.target.value)); setValue('rateCatalogId', null); setValue('overrideBs', null) }} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Los Bs se recalculan al cambiar el monto o la tasa.'} />} />
      <Controller name="overrideBs" control={control} render={({ field, fieldState }) => <NumberTextField {...field} value={allocation.bsAmount} label={values.adjustBs ? 'Monto recibido en Bs (ajustado)' : 'Monto a pagar en Bs (automático)'} disabled={disabled}
        slotProps={{ input: { readOnly: !values.adjustBs } }} onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error}
        helperText={fieldState.error?.message ?? `${formatAmount(allocation.bsPortionUsd)} USD × ${values.rate ?? 'tasa'} Bs/USD`} />} />
      <Controller name="adjustBs" control={control} render={({ field }) => <FormControlLabel label="Ajustar manualmente los Bs calculados" control={<Checkbox checked={field.value} disabled={disabled} onChange={(_, checked) => { field.onChange(checked); setValue('overrideBs', null) }} />} />} />
    </>}
    <Stack spacing={0.5}>
      <Typography sx={{ fontWeight: 600 }}>Este pago abona: {formatAmount(allocation.creditedUsd)} USD</Typography>
      <Typography color={allocation.remainingUsd < 0 ? 'error.main' : 'text.secondary'}>Saldo después del pago: {formatAmount(allocation.remainingUsd)} USD</Typography>
    </Stack>
  </Stack>
}
