import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'
import { Button, Divider, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { NumberTextField } from '@/components/ui/NumberTextField'
import type { ChargePaymentDraft } from '../schemas/charge-payment.schema'
import type { FinanceCatalog } from '../types/finance'
import { calculatePaymentAllocation } from '../utils/payment-allocation'
import { formatAmount } from '../utils/accounting-format'
import { ChargePaymentRateFields } from './ChargePaymentRateFields'

type Props = { form: UseFormReturn<ChargePaymentDraft>; balance: number; rates: FinanceCatalog[]; disabled: boolean }
export function ChargePaymentAllocationFields({ form, balance, rates, disabled }: Props) {
  const { control, setValue } = form
  const values = useWatch({ control }) as ChargePaymentDraft
  const allocation = calculatePaymentAllocation(values, balance)
  const usesBs = values.currency !== 'usd'
  return <Stack spacing={2}>
    <Divider />
    <Controller name="currency" control={control} render={({ field }) => <TextField {...field} select label="Moneda del pago" disabled={disabled} onChange={(e) => {
      field.onChange(e.target.value); setValue('paymentPlan', 'total'); setValue('amountUsd', 0); setValue('usdPart', 0); setValue('overrideBs', null)
      if (e.target.value === 'usd') { setValue('rate', null); setValue('rateCatalogId', null) }
    }}><MenuItem value="usd">Solo USD</MenuItem><MenuItem value="bs">Solo Bs</MenuItem><MenuItem value="mixed">USD y Bs (mixto)</MenuItem></TextField>} />
    {usesBs && <ChargePaymentRateFields form={form} rates={rates} disabled={disabled} />}
    <Grid container spacing={2} sx={{ alignItems: 'flex-start' }}>
      <Grid size={{ xs: 12, sm: usesBs ? 6 : 12 }}>
        {values.currency === 'mixed'
          ? <Controller name="usdPart" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Monto recibido (USD)" disabled={disabled} fullWidth
            onChange={(e) => { field.onChange(Number(e.target.value)); setValue('overrideBs', null, { shouldValidate: true }) }} error={!!fieldState.error}
            helperText={fieldState.error?.message ?? 'Los Bs se calculan sobre el saldo restante.'} />} />
          : <Controller name="amountUsd" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label={usesBs ? 'Referencia en USD' : 'Monto recibido (USD)'} value={allocation.targetUsd} disabled={disabled} fullWidth
            onChange={(e) => { field.onChange(Number(e.target.value)); setValue('paymentPlan', 'partial'); setValue('overrideBs', null, { shouldValidate: true }) }} error={!!fieldState.error}
            helperText={fieldState.error?.message ?? (usesBs ? 'Importe a convertir. El pago se registra en Bs.' : 'Puedes ingresar un abono menor al saldo.')} />} />}
      </Grid>
      {usesBs && <Grid size={{ xs: 12, sm: 6 }}>
        <Controller name="overrideBs" control={control} render={({ field, fieldState }) => <NumberTextField {...field} value={allocation.bsAmount} label="Monto recibido (Bs)" disabled={disabled} fullWidth
          onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error}
          helperText={fieldState.error?.message ?? `${formatAmount(allocation.bsPortionUsd)} USD × ${values.rate?.toLocaleString('es-VE', { maximumFractionDigits: 6 }) ?? 'tasa'} Bs/USD. Puedes ajustar este monto.`} />} />
        {values.overrideBs !== null && <Button size="small" disabled={disabled} onClick={() => setValue('overrideBs', null, { shouldValidate: true })} sx={{ mt: 0.5 }}>Recalcular Bs</Button>}
      </Grid>}
    </Grid>
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <Typography variant="body2">Abono: <strong>{formatAmount(allocation.creditedUsd)} USD</strong></Typography>
      <Typography variant="body2" color={allocation.remainingUsd < 0 ? 'error.main' : 'text.secondary'}>Saldo: <strong>{formatAmount(allocation.remainingUsd)} USD</strong></Typography>
    </Stack>
  </Stack>
}
