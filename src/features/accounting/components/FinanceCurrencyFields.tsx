import { NumberTextField } from '@/components/ui/NumberTextField'
import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'
import { useState } from 'react'
import { Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinanceCatalog } from '../types/finance'
import { formatAmount } from '../utils/accounting-format'

type Props = { form: UseFormReturn<FinancePaymentFormValues>; rates: FinanceCatalog[]; disabled: boolean; balance?: number | null }
export function FinanceCurrencyFields({ form, rates, disabled, balance }: Props) {
  const { control, setValue } = form
  const usd = useWatch({ control, name: 'usdAmount' })
  const bs = useWatch({ control, name: 'bsAmount' })
  const rate = useWatch({ control, name: 'rate' })
  const rateId = useWatch({ control, name: 'rateCatalogId' })
  const [usdEnabled, setUsdEnabled] = useState(usd > 0 || bs === 0)
  const [bsEnabled, setBsEnabled] = useState(bs > 0)
  return <Stack spacing={2}>
    <Stack direction="row" spacing={2}>
      <FormControlLabel label="Pagar en USD" control={<Checkbox disabled={disabled} checked={usdEnabled || usd > 0} onChange={(_, checked) => { setUsdEnabled(checked); if (!checked) setValue('usdAmount', 0) }} />} />
      <FormControlLabel label="Pagar en Bs" control={<Checkbox disabled={disabled} checked={bsEnabled || bs > 0} onChange={(_, checked) => { setBsEnabled(checked); if (!checked) setValue('bsAmount', 0) }} />} />
    </Stack>
    <Controller name="usdAmount" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Monto recibido (USD)" onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={disabled || !(usdEnabled || usd > 0)} />} />
    <TextField select label="Tasa por fecha" value={rateId ?? 0} disabled={disabled} onChange={(e) => {
      const item = rates.find((r) => r.id === Number(e.target.value))
      setValue('rateCatalogId', item?.id ?? null)
      setValue('rate', item?.amount ?? null)
    }}>
      <MenuItem value={0}>Tasa manual</MenuItem>
      {rates.map((item) => <MenuItem key={item.id} value={item.id}>{item.effectiveDate} · {item.name} · {item.amount} Bs/USD</MenuItem>)}
    </TextField>
    <Controller name="rate" control={control} render={({ field, fieldState }) => <NumberTextField {...field} value={field.value ?? ''} label="Tasa aplicada (Bs por USD)" onChange={(e) => { field.onChange(e.target.value === '' ? null : Number(e.target.value)); setValue('rateCatalogId', null) }} disabled={disabled} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Puedes introducir una tasa manual. Se guardará en este movimiento.'} />} />
    <Controller name="bsAmount" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Monto recibido (Bs)" onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'El monto en Bs es editable. Toda diferencia quedará como saldo en USD.'} disabled={disabled || !(bsEnabled || bs > 0)} />} />
    <Typography sx={{ fontWeight: 600 }}>Equivalente del abono: {formatAmount(usd + (rate ? bs / rate : 0))} USD</Typography>
    {balance != null && <Typography color={balance - usd - (rate ? bs / rate : 0) < -0.005 ? 'error' : 'text.secondary'}>Saldo después del abono: {formatAmount(balance - usd - (rate ? bs / rate : 0))} USD</Typography>}
  </Stack>
}
