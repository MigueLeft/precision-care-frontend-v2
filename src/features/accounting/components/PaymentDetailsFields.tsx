import { DateInput } from '@/components/ui/DateInput'
import { Controller, useWatch, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Alert, Button, Grid, MenuItem, TextField } from '@mui/material'
import { paymentMethodRequiresReference, usePaymentMethods } from '@/features/catalogs'
import { paymentToday } from '../schemas/accounting.schema'

type Props<T extends FieldValues> = { control: Control<T>; dateName: Path<T>; disabled: boolean; onMethodChange: () => void; twoColumns?: boolean }
export function PaymentDetailsFields<T extends FieldValues>({ control, dateName, disabled, onMethodChange, twoColumns = false }: Props<T>) {
  const methods = usePaymentMethods('accounting')
  const available = methods.data?.filter((method) => method.active) ?? []
  const methodId = useWatch({ control, name: 'paymentMethodId' as Path<T> })
  const method = available.find((item) => item.id === methodId)
  return <Grid container spacing={2}>
    <Grid size={{ xs: 12, sm: twoColumns ? 6 : 12 }}><Controller name={dateName} control={control} render={({ field, fieldState }) => <DateInput {...field} type="date" label="Fecha del movimiento" required fullWidth disabled={disabled}
      error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: paymentToday() } }} />} /></Grid>
    {methods.isError && <Grid size={12}><Alert severity="error" action={<Button onClick={() => void methods.refetch()}>Reintentar</Button>}>No se pudieron cargar los métodos de pago.</Alert></Grid>}
    {!methods.isLoading && !methods.isError && !available.length && <Grid size={12}><Alert severity="warning">Crea o activa un método de pago en Catálogos para continuar.</Alert></Grid>}
    <Grid size={{ xs: 12, sm: twoColumns ? 6 : 12 }}><Controller name={'paymentMethodId' as Path<T>} control={control} render={({ field, fieldState }) => <TextField {...field} select label="Método de pago" value={field.value || ''} onChange={(event) => { onMethodChange(); field.onChange(Number(event.target.value)) }}
      disabled={methods.isLoading || disabled} error={!!fieldState.error} helperText={fieldState.error?.message} fullWidth>
      {available.map((method) => <MenuItem key={method.id} value={method.id}>{method.name}</MenuItem>)}
    </TextField>} /></Grid>
    {method && paymentMethodRequiresReference(method) && <Grid size={12}><Controller name={'paymentReference' as Path<T>} control={control} render={({ field, fieldState }) => <TextField {...field} label="Referencia o comprobante" required fullWidth disabled={disabled}
      error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ htmlInput: { maxLength: 100 } }} />} /></Grid>}
  </Grid>
}
