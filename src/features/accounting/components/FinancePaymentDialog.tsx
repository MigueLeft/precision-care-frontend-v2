import { Controller } from 'react-hook-form'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, useMediaQuery, useTheme } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { usePaymentMethods } from '@/features/catalogs'
import { useFinanceCatalogs, useFinanceMutation } from '../hooks/useFinance'
import { financePaymentPayload, useFinancePaymentForm, validateFinanceReference } from '../hooks/useFinancePaymentForm'
import { saveFinancePayment } from '../services/finance.service'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinancePayment } from '../types/finance'
import { FinanceCurrencyFields } from './FinanceCurrencyFields'
import { FinanceCheckoutDialog } from './FinanceCheckoutDialog'

type Props = { onClose: () => void; chargeId?: number; appointmentId?: number; concept?: string; balance?: number | null; payment?: FinancePayment }
export function FinancePaymentDialog(props: Props) {
  return !props.payment && (props.chargeId || props.appointmentId)
    ? <FinanceCheckoutDialog onClose={props.onClose} chargeId={props.chargeId} appointmentId={props.appointmentId} />
    : <FinanceMovementDialog {...props} />
}

function FinanceMovementDialog({ onClose, payment, concept }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'))
  const methods = usePaymentMethods('accounting')
  const catalogs = useFinanceCatalogs()
  const expense = !payment?.chargeId
  const form = useFinancePaymentForm(concept, 0, payment)
  const save = useFinanceMutation(async (v: FinancePaymentFormValues) =>
    saveFinancePayment(financePaymentPayload(v, payment?.chargeId ?? null),
      payment ? { id: payment.id, version: payment.version, reason: v.reason } : undefined),
  payment ? 'Pago editado con historial y motivo' : 'Gasto registrado', onClose)
  const unavailable = methods.isLoading || methods.isError || catalogs.isLoading || catalogs.isError
  return <Dialog open fullWidth fullScreen={fullScreen} maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{payment ? 'Editar movimiento' : 'Registrar gasto'}</DialogTitle>
    <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
      {(methods.isError || catalogs.isError) && <Alert severity="error">No se pudieron cargar los catálogos.
        <Button onClick={() => { void methods.refetch(); void catalogs.refetch() }}>Reintentar</Button>
      </Alert>}
      {expense && <Controller name="expenseCatalogId" control={form.control} render={({ field }) =>
        <TextField select label="Concepto de gasto fijo (opcional)" value={field.value ?? ''} disabled={save.isPending}
          onChange={e => {
            const item = catalogs.data?.find(c => c.id === Number(e.target.value))
            field.onChange(item?.id ?? null)
            if (item) {
              form.setValue('concept', item.name); form.setValue('currency', 'usd')
              form.setValue('usdAmount', item.amount); form.setValue('bsAmount', 0)
              form.setValue('bsEquivalentUsd', 0); form.setValue('bsPaymentMethodId', null)
            }
          }}>
          <MenuItem value="">Gasto ocasional, sin catálogo</MenuItem>
          {catalogs.data?.filter(c => c.kind === 'fixed_expense' && c.active).map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
        </TextField>} />}
      <Controller name="concept" control={form.control} render={({ field, fieldState }) =>
        <TextField {...field} label="Concepto" error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      <FinanceCurrencyFields form={form} methods={methods.data?.filter(m => m.active) ?? []} disabled={save.isPending || unavailable} />
      <Controller name="paymentDate" control={form.control} render={({ field, fieldState }) =>
        <TextField {...field} type="date" label="Fecha de pago" slotProps={{ inputLabel: { shrink: true } }}
          error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      {payment && <Controller name="reason" control={form.control} render={({ field, fieldState }) =>
        <TextField {...field} label="Motivo de la edición" required multiline minRows={2} error={!!fieldState.error}
          helperText={fieldState.error?.message ?? 'El historial conservará los valores anteriores y nuevos.'} disabled={save.isPending} />} />}
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={save.isPending}>Cancelar</Button>
      <AppButton variant="contained" loading={save.isPending} disabled={unavailable} onClick={form.handleSubmit(v => {
        if (!validateFinanceReference(form, methods.data ?? [])) return
        if (payment && v.reason.trim().length < 5) { form.setError('reason', { message: 'Explica el motivo con al menos 5 caracteres.' }); return }
        save.mutate(v)
      })}>{payment ? 'Guardar edición' : 'Registrar'}</AppButton>
    </DialogActions>
  </Dialog>
}
