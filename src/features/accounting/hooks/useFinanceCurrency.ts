import { useWatch, type UseFormReturn } from 'react-hook-form'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import { roundMoney } from './useFinancePaymentForm'

export function useFinanceCurrency(form: UseFormReturn<FinancePaymentFormValues>, balance?: number | null) {
  const values = useWatch({ control: form.control })
  const full = balance != null && values.settlementMode === 'full'
  function recalculate() {
    const v = form.getValues()
    if (balance != null && v.settlementMode === 'full') {
      const usd = v.currency === 'usd' ? balance : v.currency === 'bs' ? 0 : v.usdAmount
      const equivalent = Math.max(0, roundMoney(balance - usd))
      form.setValue('usdAmount', usd)
      form.setValue('bsEquivalentUsd', equivalent)
      form.setValue('bsAmount', v.currency === 'usd' ? 0 : roundMoney(equivalent * (v.rate ?? 0)))
    } else {
      form.setValue('bsAmount', v.currency === 'usd' ? 0 : roundMoney(v.bsEquivalentUsd * (v.rate ?? 0)))
    }
  }
  function currency(value: FinancePaymentFormValues['currency']) {
    form.setValue('currency', value)
    if (value === 'bs') { form.setValue('usdAmount', 0); form.setValue('usdPaymentMethodId', null) }
    if (value === 'usd') { form.setValue('bsAmount', 0); form.setValue('bsEquivalentUsd', 0); form.setValue('bsPaymentMethodId', null) }
    recalculate()
  }
  function mode(value: FinancePaymentFormValues['settlementMode']) {
    form.setValue('settlementMode', value)
    if (value === 'partial') {
      form.setValue('usdAmount', 0); form.setValue('bsAmount', 0); form.setValue('bsEquivalentUsd', 0)
    }
    recalculate()
  }
  function amount(name: 'usdAmount' | 'bsEquivalentUsd' | 'bsAmount', value: number) {
    form.setValue(name, value, { shouldDirty: true })
    if (name === 'bsAmount') {
      const appliedRate = form.getValues('rate')
      form.setValue('bsEquivalentUsd', appliedRate ? roundMoney(value / appliedRate) : 0)
    } else if (name === 'bsEquivalentUsd' || full) recalculate()
  }
  function rate(value: number | null) {
    form.setValue('rate', value, { shouldDirty: true }); form.setValue('rateCatalogId', null)
    recalculate()
  }
  return { values, full, currency, mode, amount, rate, recalculate }
}
