import { Controller, type UseFormReturn } from 'react-hook-form'
import { Grid, MenuItem, TextField } from '@mui/material'
import { NumberTextField } from '@/components/ui/NumberTextField'
import type { ChargePaymentDraft } from '../schemas/charge-payment.schema'
import type { FinanceCatalog } from '../types/finance'

type Props = { form: UseFormReturn<ChargePaymentDraft>; rates: FinanceCatalog[]; disabled: boolean }
export function ChargePaymentRateFields({ form, rates, disabled }: Props) {
  const { control, setValue } = form
  return <Grid container spacing={2}>
    <Grid size={{ xs: 12, sm: 6 }}><Controller name="rateCatalogId" control={control} render={({ field }) => <TextField select label="Tasa por fecha" value={field.value ?? 0} disabled={disabled} fullWidth onChange={(e) => {
      const item = rates.find((r) => r.id === Number(e.target.value))
      field.onChange(item?.id ?? null); setValue('rate', item?.amount ?? null); setValue('overrideBs', null, { shouldValidate: true })
    }}><MenuItem value={0}>Tasa manual</MenuItem>{rates.map((r) => <MenuItem key={r.id} value={r.id}>{r.effectiveDate} · {r.name} · {r.amount} Bs/USD</MenuItem>)}</TextField>} /></Grid>
    <Grid size={{ xs: 12, sm: 6 }}><Controller name="rate" control={control} render={({ field, fieldState }) => <NumberTextField {...field} value={field.value ?? ''} label="Tasa aplicada (Bs por USD)" disabled={disabled} fullWidth
      onChange={(e) => { field.onChange(e.target.value === '' ? null : Number(e.target.value)); setValue('rateCatalogId', null); setValue('overrideBs', null, { shouldValidate: true }) }}
      error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Al cambiarla, se recalculan los Bs.'} />} /></Grid>
  </Grid>
}
