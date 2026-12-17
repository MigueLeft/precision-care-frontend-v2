import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useCan } from '@/features/identity'
import { usePaymentMethods } from '@/features/catalogs'
import { useFinanceCatalogs, useFinanceMutation, usePaymentContext } from '../hooks/useFinance'
import { prepareAppointmentCharge, saveFinancePayment } from '../services/finance.service'
import { getChargePaymentSchema, type ChargePaymentDraft } from '../schemas/charge-payment.schema'
import { calculatePaymentAllocation } from '../utils/payment-allocation'
import { ChargePaymentAllocationFields } from './ChargePaymentAllocationFields'
import { ChargePaymentHistory } from './ChargePaymentHistory'
import { PaymentDetailsFields } from './PaymentDetailsFields'

type Props = { onClose: () => void; chargeId?: number; appointmentId?: number; concept?: string }
export function ChargePaymentDialog({ onClose, chargeId, appointmentId, concept }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'))
  const { can } = useCan()
  const [page, setPage] = useState(1)
  const context = usePaymentContext(appointmentId ? 'appointments' : 'charges', appointmentId ?? chargeId ?? 0, page)
  const balance = context.data?.balanceUsd ?? 0
  const catalogs = useFinanceCatalogs()
  const methods = usePaymentMethods('accounting')
  const form = useForm<ChargePaymentDraft>({ resolver: zodResolver(getChargePaymentSchema(balance)), defaultValues: {
    concept: concept ?? '', paymentPlan: 'total', currency: 'usd', amountUsd: 0, usdPart: 0,
    rate: null, rateCatalogId: null, overrideBs: null,
    paymentMethodId: 0, paymentReference: '', paymentDate: new Date().toLocaleDateString('en-CA'),
  } })
  const values = useWatch({ control: form.control }) as ChargePaymentDraft
  const allocation = calculatePaymentAllocation(values, balance)
  const save = useFinanceMutation(async (v: ChargePaymentDraft) => {
    const amounts = calculatePaymentAllocation(v, balance)
    try {
      const id = appointmentId ? (await prepareAppointmentCharge(appointmentId)).id : chargeId
      if (!id) throw new Error('No se pudo identificar la cuenta del pago.')
      return await saveFinancePayment({ chargeId: id, concept: v.concept, usdAmount: amounts.usdAmount, bsAmount: amounts.bsAmount,
        rate: amounts.bsAmount > 0 ? v.rate : null, rateCatalogId: amounts.bsAmount > 0 ? v.rateCatalogId : null,
        paymentDate: v.paymentDate, paymentMethodId: v.paymentMethodId, paymentReference: v.paymentReference })
    } catch (error) { void context.refetch(); throw error }
  }, 'Pago registrado y saldo actualizado', async () => {
    await context.refetch()
    setPage(1)
    form.reset({ ...form.getValues(), paymentPlan: 'partial', amountUsd: 0, usdPart: 0, overrideBs: form.getValues('currency') === 'mixed' ? 0 : null, paymentReference: '' })
  })
  const pending = save.isPending || context.isFetching
  const unavailable = catalogs.isLoading || catalogs.isError || methods.isLoading || methods.isError
  const settled = context.data?.balanceUsd === 0
  const canPay = !context.isError && !!context.data?.payable && balance > 0 && can('contabilidad:create')
  return <Dialog open fullWidth fullScreen={fullScreen} maxWidth={canPay ? 'md' : 'sm'} onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>{settled ? 'Cuenta saldada' : 'Pago de la cuenta'}</DialogTitle>
    <DialogContent sx={{ display: canPay ? { xs: 'block', md: 'flex' } : 'block', minHeight: 0, overflowY: canPay ? { xs: 'auto', md: 'hidden' } : 'auto' }}><QueryBoundary isLoading={context.isLoading} isError={context.isError} error={context.error}>
      {context.data && <Stack direction={canPay ? { xs: 'column', md: 'row' } : 'column'} spacing={2.5} sx={{ pt: 1, flex: canPay ? { md: 1 } : undefined, minHeight: { md: 0 }, width: '100%' }}>
        <Stack spacing={2} sx={{ flex: canPay ? { md: 1 } : undefined, width: '100%', minWidth: 0, minHeight: { md: 0 }, overflowY: canPay ? { md: 'auto' } : undefined, pr: canPay ? { md: 1 } : 0, pt: 1, pb: 0.5 }}>
          {!canPay && concept && <Typography sx={{ fontWeight: 600 }}>{concept}</Typography>}
          {settled && <Alert severity="success">La deuda está cancelada en su totalidad.</Alert>}
          {!context.data.payable && <Alert severity="warning">Esta cuenta no admite nuevos pagos.</Alert>}
          {context.data.totalUsd === null && <Alert severity="warning">Define el precio de la cuenta antes de registrar pagos.</Alert>}
          {!can('contabilidad:create') && !settled && <Alert severity="info">Puedes consultar los pagos. No tienes permiso para registrar abonos.</Alert>}
          {canPay && <>
            <Controller name="concept" control={form.control} render={({ field, fieldState }) => <TextField {...field} label="Concepto" disabled={pending} error={!!fieldState.error} helperText={fieldState.error?.message} />} />
            <PaymentDetailsFields control={form.control} dateName="paymentDate" disabled={pending} twoColumns onMethodChange={() => { form.setValue('paymentReference', ''); form.clearErrors('paymentReference') }} />
            {unavailable && <Alert severity={catalogs.isError || methods.isError ? 'error' : 'info'}>Cargando los métodos y las tasas. <Button onClick={() => { void catalogs.refetch(); void methods.refetch() }}>Reintentar</Button></Alert>}
            <ChargePaymentAllocationFields form={form} balance={balance} rates={catalogs.data?.filter(r => r.kind === 'exchange_rate' && r.active) ?? []} disabled={pending} />
          </>}
        </Stack>
        <Stack sx={{ width: canPay ? { xs: '100%', md: 260 } : '100%', flexShrink: 0, minHeight: 0 }}><ChargePaymentHistory context={context.data} loading={pending} onPageChange={setPage} /></Stack>
      </Stack>}
    </QueryBoundary>
    {context.isError && <Button onClick={() => void context.refetch()}>Reintentar</Button>}
    </DialogContent>
    <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={onClose} disabled={save.isPending}>Cerrar</Button>
      {canPay && <AppButton variant="contained" loading={save.isPending} disabled={pending || unavailable} onClick={form.handleSubmit((v) => {
        if (methods.data?.find(m => m.id === v.paymentMethodId)?.requiresReference && !v.paymentReference?.trim()) {
          form.setError('paymentReference', { message: 'Indica la referencia o comprobante.' }); return
        }
        save.mutate(v)
      })}>{allocation.remainingUsd > 0 ? 'Registrar abono' : 'Pagar saldo completo'}</AppButton>}
    </DialogActions>
  </Dialog>
}
