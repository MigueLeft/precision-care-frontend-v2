import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Step, StepLabel, Stepper, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { usePaymentMethods } from '@/features/catalogs'
import { useCan } from '@/features/identity'
import { useFinanceCatalogs, useFinanceCheckout } from '../hooks/useFinance'
import { useFinanceCheckoutWizard } from '../hooks/useFinanceCheckoutWizard'
import { getApiErrorMessage } from '@/utils/get-api-error-message'
import type { FinanceCatalog, FinanceCheckoutContext } from '../types/finance'
import { FinanceCheckoutItems } from './FinanceCheckoutItems'
import { FinanceCurrencyFields } from './FinanceCurrencyFields'
import { FinancePaymentSummary } from './FinancePaymentSummary'
import { ChargePaymentDialog } from './ChargePaymentDialog'
import { FinanceCheckoutHistory } from './FinanceCheckoutHistory'

type Props = { onClose: () => void; chargeId?: number; appointmentId?: number }
const steps = ['Conceptos', 'Pago', 'Confirmación']
export function FinanceCheckoutDialog({ onClose, chargeId, appointmentId }: Props) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'))
  const [busy, setBusy] = useState(false)
  const { can } = useCan()
  const context = useFinanceCheckout({ chargeId, appointmentId })
  const catalogs = useFinanceCatalogs()
  const methods = usePaymentMethods('accounting')
  const loading = context.isFetching || catalogs.isLoading || methods.isLoading
  const error = context.isError || catalogs.isError || methods.isError
  if (!loading && !error && context.data && (!can('contabilidad:create') || context.data.balanceUsd === 0 || context.data.payable === false)) {
    return <ChargePaymentDialog onClose={onClose} chargeId={chargeId} appointmentId={appointmentId} concept={context.data.concept} />
  }
  return <Dialog open fullWidth fullScreen={fullScreen} maxWidth="sm" onClose={busy ? undefined : onClose}>
    {loading || error || !context.data ? <>
      <DialogTitle>Registrar pago</DialogTitle><DialogContent>
        {error ? <Alert severity="error">No se pudo cargar la información del cobro.
          <Button onClick={() => { void context.refetch(); void catalogs.refetch(); void methods.refetch() }}>Reintentar</Button>
        </Alert> : <Typography role="status">Cargando cuenta y métodos de pago…</Typography>}
      </DialogContent><DialogActions><Button onClick={onClose}>Cancelar</Button></DialogActions>
    </> : context.data.balanceUsd == null ? <>
      <DialogTitle>Registrar pago</DialogTitle><DialogContent><Alert severity="warning">Define primero el precio de la cuenta para registrar el pago.</Alert></DialogContent>
      <DialogActions><Button onClick={onClose}>Cerrar</Button></DialogActions>
    </> : <FinanceCheckoutWizard context={context.data} catalogs={catalogs.data ?? []}
      methods={methods.data?.filter(m => m.active) ?? []} onClose={onClose} setBusy={setBusy} />}
  </Dialog>
}

type WizardProps = { context: FinanceCheckoutContext; catalogs: FinanceCatalog[]; methods: { id: number; name: string; active: boolean; requiresReference?: boolean }[]; onClose: () => void; setBusy: (busy: boolean) => void }
function FinanceCheckoutWizard({ context, catalogs, methods, onClose, setBusy }: WizardProps) {
  const { form, step, setStep, balance, save, next, confirm } = useFinanceCheckoutWizard(context, onClose, methods)
  const compact = useMediaQuery(useTheme().breakpoints.down('sm'))
  return <>
    <DialogTitle>Registrar pago</DialogTitle>
    <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
      {compact ? <Typography sx={{ fontWeight: 600 }}>Paso {step + 1} de 3 · {steps[step]}</Typography> :
        <Stepper activeStep={step}>{steps.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}</Stepper>}
      {form.formState.errors.root && <Alert severity="error">{form.formState.errors.root.message}</Alert>}
      {save.isError && <Alert severity="error">{getApiErrorMessage(save.error, 'No se pudo confirmar el pago.')} Si el saldo cambió, cierra y vuelve a abrir la cuenta.</Alert>}
      {!methods.length && <Alert severity="warning">Agrega al menos un método de pago activo para continuar.</Alert>}
      {step === 0 && <>
        <FinanceCheckoutItems form={form} context={context} catalogs={catalogs} disabled={save.isPending} />
        {context.chargeId && <FinanceCheckoutHistory chargeId={context.chargeId} />}
      </>}
      {step === 1 && <>
        <FinanceCurrencyFields form={form} balance={balance} methods={methods} disabled={save.isPending} settlement />
        <Controller name="paymentDate" control={form.control} render={({ field, fieldState }) =>
          <TextField {...field} type="date" label="Fecha de pago" slotProps={{ inputLabel: { shrink: true } }}
            error={!!fieldState.error} helperText={fieldState.error?.message} disabled={save.isPending} />} />
      </>}
      {step === 2 && <FinancePaymentSummary values={form.getValues()} context={context} catalogs={catalogs} methods={methods} balance={balance} />}
    </Stack></DialogContent>
    <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
      <Button disabled={save.isPending} onClick={onClose}>Cancelar</Button>
      {step > 0 && <Button disabled={save.isPending} onClick={() => { form.clearErrors(); setStep(step - 1) }}>Atrás</Button>}
      <AppButton variant="contained" loading={save.isPending} disabled={!methods.length}
        onClick={step === 2 ? async () => { setBusy(true); try { await confirm() } finally { setBusy(false) } } : () => void next()}>{step === 2 ? 'Confirmar y registrar pago' : 'Siguiente'}</AppButton>
    </DialogActions>
  </>
}
