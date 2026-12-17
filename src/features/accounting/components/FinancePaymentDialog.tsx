import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { usePaymentMethods } from '@/features/catalogs'
import { useFinanceCatalogs, useFinanceMutation } from '../hooks/useFinance'
import { prepareAppointmentCharge, saveFinancePayment } from '../services/finance.service'
import { financePaymentFormSchema, type FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinancePayment } from '../types/finance'
import { FinanceCurrencyFields } from './FinanceCurrencyFields'
import { ChargePaymentDialog } from './ChargePaymentDialog'
import { formatAmount } from '../utils/accounting-format'

type Props = { onClose: () => void; chargeId?: number; appointmentId?: number; concept?: string; balance?: number | null; payment?: FinancePayment }
export function FinancePaymentDialog(props: Props) {
  if (!props.payment && (props.appointmentId || props.chargeId)) return <ChargePaymentDialog {...props} />
  return <ManualFinancePaymentDialog {...props} />
}

function ManualFinancePaymentDialog({ onClose, chargeId, appointmentId, concept, balance, payment }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'))
  const methods = usePaymentMethods('accounting')
  const catalogs = useFinanceCatalogs()
  const expense = !chargeId && !appointmentId && !payment?.chargeId
  const form = useForm<FinancePaymentFormValues>({ resolver: zodResolver(financePaymentFormSchema), defaultValues: {
    paymentReference: payment?.paymentReference ?? '',
    concept: payment?.concept ?? concept ?? '', usdAmount: payment?.usdAmount ?? balance ?? 0, bsAmount: payment?.bsAmount ?? 0,
    rate: payment?.rate ?? null, rateCatalogId: payment?.rateCatalogId ?? null, expenseCatalogId: payment?.expenseCatalogId ?? null,
    paymentMethodId: payment?.paymentMethodId ?? 0, paymentDate: payment?.paymentDate ?? new Date().toLocaleDateString('en-CA'), reason: '',
  } })
  const selectedMethodId = useWatch({ control: form.control, name: 'paymentMethodId' })
  const needsReference = methods.data?.find(m => m.id === selectedMethodId)?.requiresReference
  const save = useFinanceMutation(async (v: FinancePaymentFormValues) => {
    const target = appointmentId ? (await prepareAppointmentCharge(appointmentId)).id : payment?.chargeId ?? chargeId ?? null
    return saveFinancePayment({ ...v, chargeId: target }, payment ? { id: payment.id, version: payment.version, reason: v.reason } : undefined)
  }, payment ? 'Pago editado con historial y motivo' : expense ? 'Gasto registrado' : 'Abono registrado', onClose)
  const unavailable = methods.isLoading || methods.isError || catalogs.isLoading || catalogs.isError
  return <Dialog open fullWidth fullScreen={fullScreen} maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{payment ? 'Editar movimiento' : expense ? 'Registrar gasto' : 'Registrar pago'}</DialogTitle>
    <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
      {balance != null && <Typography sx={{ fontWeight: 600 }}>Saldo pendiente: {formatAmount(balance)} USD</Typography>}
      {(methods.isError || catalogs.isError) && <Alert severity="error">No se pudieron cargar los catálogos. <Button onClick={() => { void methods.refetch(); void catalogs.refetch() }}>Reintentar</Button></Alert>}
      {expense && <Controller name="expenseCatalogId" control={form.control} render={({ field }) => <TextField select label="Concepto de gasto fijo (opcional)" value={field.value ?? ''} disabled={save.isPending} onChange={(e) => {
        const item = catalogs.data?.find((c) => c.id === Number(e.target.value))
        field.onChange(item?.id ?? null)
        if (item) { form.setValue('concept', item.name); form.setValue('usdAmount', item.amount) }
      }}><MenuItem value="">Gasto ocasional, sin catálogo</MenuItem>{catalogs.data?.filter((c) => c.kind === 'fixed_expense' && c.active).map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}</TextField>} />}
      <Controller name="concept" control={form.control} render={({ field, fieldState }) => <TextField {...field} label="Concepto" error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      <FinanceCurrencyFields form={form} balance={balance} rates={catalogs.data?.filter((c) => c.kind === 'exchange_rate' && c.active) ?? []} disabled={save.isPending} />
      {balance != null && <Button disabled={save.isPending} onClick={() => {
        const rate = form.getValues('rate')
        const usd = form.getValues('usdAmount')
        if (!rate) { form.setError('rate', { message: 'Selecciona primero una tasa.' }); return }
        form.setValue('bsAmount', Math.round(Math.max(0, balance - usd) * rate * 100) / 100)
      }}>Calcular saldo restante en Bs</Button>}
      <Controller name="paymentMethodId" control={form.control} render={({ field, fieldState }) => <TextField {...field} select label="Método de pago" value={field.value || ''} onChange={(e) => field.onChange(Number(e.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending || unavailable}>
        <MenuItem value="" disabled>{methods.isLoading ? 'Cargando métodos…' : 'Selecciona un método de pago'}</MenuItem>
        {methods.data?.filter((m) => m.active).map((m) => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
      </TextField>} />
      {needsReference && <Controller name="paymentReference" control={form.control} render={({ field, fieldState }) => <TextField {...field} value={field.value ?? ''} label="Referencia o comprobante" required error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />}
      <Controller name="paymentDate" control={form.control} render={({ field, fieldState }) => <TextField {...field} type="date" label="Fecha de pago" slotProps={{ inputLabel: { shrink: true } }} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      {payment && <Controller name="reason" control={form.control} render={({ field, fieldState }) => <TextField {...field} label="Motivo de la edición" required multiline minRows={2} error={!!fieldState.error} helperText={fieldState.error?.message ?? 'El historial conservará los valores anteriores y nuevos.'} disabled={save.isPending} />} />}
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button><AppButton variant="contained" loading={save.isPending} disabled={unavailable} onClick={form.handleSubmit((v) => {
      if (needsReference && !v.paymentReference?.trim()) { form.setError('paymentReference', { message: 'Indica la referencia o comprobante.' }); return }
      if (payment && v.reason.trim().length < 5) { form.setError('reason', { message: 'Explica el motivo con al menos 5 caracteres.' }); return }
      save.mutate(v)
    })}>{payment ? 'Guardar edición' : 'Registrar'}</AppButton></DialogActions>
  </Dialog>
}
