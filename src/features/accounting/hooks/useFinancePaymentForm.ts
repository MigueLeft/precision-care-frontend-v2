import { useForm, type UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { financePaymentFormSchema, type FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinancePayment, FinancePaymentPayload } from '../types/finance'

export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
export const paymentEquivalent = (v: Pick<FinancePaymentFormValues, 'usdAmount' | 'bsAmount' | 'rate'>) =>
  roundMoney(v.usdAmount + (v.rate ? v.bsAmount / v.rate : 0))

export function validateFinanceReference(form: UseFormReturn<FinancePaymentFormValues>, methods: { id: number; requiresReference?: boolean }[]) {
  const v = form.getValues()
  const required = methods.some(m => m.requiresReference &&
    ((v.usdAmount > 0 && m.id === v.usdPaymentMethodId) || (v.bsAmount > 0 && m.id === v.bsPaymentMethodId)))
  if (!required || v.paymentReference?.trim()) return true
  form.setError('paymentReference', { message: 'Indica la referencia o comprobante para los métodos seleccionados.' })
  return false
}

export function useFinancePaymentForm(concept = '', balance = 0, payment?: FinancePayment) {
  return useForm<FinancePaymentFormValues>({
    resolver: zodResolver(financePaymentFormSchema),
    defaultValues: {
      concept: payment?.concept ?? concept, usdAmount: payment?.usdAmount ?? balance,
      bsAmount: payment?.bsAmount ?? 0, rate: payment?.rate ?? null,
      rateCatalogId: null, expenseCatalogId: payment?.expenseCatalogId ?? null,
      usdPaymentMethodId: payment?.usdPaymentMethodId ?? payment?.paymentMethodId ?? null,
      bsPaymentMethodId: payment?.bsPaymentMethodId ?? payment?.paymentMethodId ?? null,
      paymentReference: payment?.paymentReference ?? '',
      paymentDate: payment?.paymentDate ?? new Date().toLocaleDateString('en-CA'), reason: '',
      settlementMode: 'full', currency: payment?.bsAmount ? payment.usdAmount ? 'mixed' : 'bs' : 'usd',
      bsEquivalentUsd: payment?.rate ? roundMoney(payment.bsAmount / payment.rate) : 0, items: [],
    },
  })
}

export function financePaymentPayload(v: FinancePaymentFormValues, chargeId: number | null): FinancePaymentPayload {
  return {
    paymentReference: v.paymentReference,
    chargeId, concept: v.concept, usdAmount: v.usdAmount, bsAmount: v.bsAmount,
    rate: v.bsAmount > 0 ? v.rate : null, rateCatalogId: null,
    expenseCatalogId: v.expenseCatalogId,
    usdPaymentMethodId: v.usdAmount > 0 ? v.usdPaymentMethodId : null,
    bsPaymentMethodId: v.bsAmount > 0 ? v.bsPaymentMethodId : null, paymentDate: v.paymentDate,
  }
}
