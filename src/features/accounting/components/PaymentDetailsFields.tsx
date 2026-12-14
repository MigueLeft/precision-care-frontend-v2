import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material'
import { usePaymentMethods } from '@/features/catalogs'
import { paymentToday } from '../schemas/accounting.schema'

type Props<T extends FieldValues> = { control: Control<T>; dateName: Path<T>; disabled: boolean }
export function PaymentDetailsFields<T extends FieldValues>({ control, dateName, disabled }: Props<T>) {
  const methods = usePaymentMethods('accounting')
  const available = methods.data?.filter((method) => method.active) ?? []
  return <Stack spacing={2}>
    <Controller name={dateName} control={control} render={({ field, fieldState }) => <TextField {...field} type="date" label="Fecha del movimiento" required fullWidth disabled={disabled}
      error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: paymentToday() } }} />} />
    <Controller name={'paymentReference' as Path<T>} control={control} render={({ field, fieldState }) => <TextField {...field} label="Referencia o comprobante" required fullWidth disabled={disabled}
      error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ htmlInput: { maxLength: 100 } }} />} />
    {methods.isError && <Alert severity="error" action={<Button onClick={() => void methods.refetch()}>Reintentar</Button>}>No se pudieron cargar los métodos de pago.</Alert>}
    {!methods.isLoading && !methods.isError && !available.length && <Alert severity="warning">Crea o activa un método de pago en Catálogos para continuar.</Alert>}
    <Controller name={'paymentMethodId' as Path<T>} control={control} render={({ field, fieldState }) => <TextField {...field} select label="Método de pago" value={field.value || ''} onChange={(event) => field.onChange(Number(event.target.value))}
      disabled={methods.isLoading || disabled} error={!!fieldState.error} helperText={fieldState.error?.message} fullWidth>
      {available.map((method) => <MenuItem key={method.id} value={method.id}>{method.name}</MenuItem>)}
    </TextField>} />
  </Stack>
}
