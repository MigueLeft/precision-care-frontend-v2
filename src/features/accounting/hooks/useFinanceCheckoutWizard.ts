import { useState } from 'react'
import { useWatch } from 'react-hook-form'
import type { FinanceCheckoutContext } from '../types/finance'
import { confirmFinanceCheckout } from '../services/finance.service'
import { useFinanceMutation } from './useFinance'
import { financePaymentPayload, paymentEquivalent, roundMoney, useFinancePaymentForm, validateFinanceReference } from './useFinancePaymentForm'
import { useFinanceCurrency } from './useFinanceCurrency'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'

export function useFinanceCheckoutWizard(context: FinanceCheckoutContext, onClose: () => void, methods: { id: number; requiresReference?: boolean }[]) {
  const form = useFinancePaymentForm(context.concept, context.balanceUsd ?? 0)
  const values = useWatch({ control: form.control })
  const balance = roundMoney((context.balanceUsd ?? 0) + (values.items ?? []).reduce((sum, i) => sum + (i.quantity ?? 0) * (i.unitPriceUsd ?? 0), 0))
  const currency = useFinanceCurrency(form, balance)
  const [step, setStep] = useState(0)
  const [request, setRequest] = useState({ key: crypto.randomUUID(), signature: '' })
  const save = useFinanceMutation(confirmFinanceCheckout, 'Pago y conceptos registrados', onClose)
  function validateBalance(v: FinancePaymentFormValues) {
    const paid = paymentEquivalent(v)
    const remaining = roundMoney(balance - paid)
    if (remaining < 0 || (v.settlementMode === 'full' ? remaining !== 0 : remaining <= 0)) {
      form.setError('root', { message: v.settlementMode === 'full' ? 'El pago completo debe cubrir exactamente el saldo. Revisa los montos y la tasa.' : 'El abono debe ser menor que el saldo pendiente.' })
      return false
    }
    return true
  }
  async function next() {
    form.clearErrors()
    if (step === 0) {
      if (!await form.trigger(['concept', 'items'], { shouldFocus: true })) return
      if (balance > 99999999.99 || (context.totalUsd ?? 0) + balance - (context.balanceUsd ?? 0) > 99999999.99) {
        form.setError('root', { message: 'El total supera el máximo permitido.' }); return
      }
      currency.recalculate()
      setStep(1)
    } else if (await form.trigger(undefined, { shouldFocus: true }) && validateFinanceReference(form, methods) && validateBalance(form.getValues())) setStep(2)
  }
  const confirm = form.handleSubmit(async v => {
    if (save.isPending || !validateFinanceReference(form, methods) || !validateBalance(v)) return
    const payload = {
      ...financePaymentPayload(v, context.appointmentId ? null : context.chargeId),
      appointmentId: context.appointmentId, version: context.version,
      expectedBalance: context.balanceUsd ?? 0, settlementMode: v.settlementMode, items: v.items,
    }
    const signature = JSON.stringify(payload)
    const key = request.signature && request.signature !== signature ? crypto.randomUUID() : request.key
    setRequest({ key, signature })
    try { await save.mutateAsync({ ...payload, idempotencyKey: key }) } catch { /* El hook muestra el error y conserva el formulario. */ }
  })
  return { form, step, setStep, balance, save, next, confirm }
}
