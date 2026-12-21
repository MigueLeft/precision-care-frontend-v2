import { z } from 'zod'
import { financePaymentFormSchema } from './finance.schema'
import { calculatePaymentAllocation } from '../utils/payment-allocation'

const money = z.number().finite().min(0).max(99999999.99).multipleOf(0.01)
const draft = z.object({
  concept: financePaymentFormSchema.shape.concept,
  paymentPlan: z.enum(['total', 'partial']),
  currency: z.enum(['usd', 'bs', 'mixed']),
  amountUsd: money,
  usdPart: money,
  rate: financePaymentFormSchema.shape.rate,
  rateCatalogId: z.number().int().positive().nullable(),
  overrideBs: money.nullable(),
  paymentMethodId: z.number().int().positive('Selecciona un método de pago.'),
  paymentDate: financePaymentFormSchema.shape.paymentDate,
  paymentReference: financePaymentFormSchema.shape.paymentReference,
})
export type ChargePaymentDraft = z.infer<typeof draft>
export function getChargePaymentSchema(balance: number) {
  return draft.superRefine((value, ctx) => {
    const payment = calculatePaymentAllocation(value, balance)
    const error = (path: keyof ChargePaymentDraft, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    if (payment.targetUsd <= 0) error('amountUsd', 'Indica cuánto vas a abonar.')
    if (payment.targetUsd > balance) error('amountUsd', 'El abono no puede superar el saldo pendiente.')
    if (value.currency === 'mixed' && value.usdPart > payment.targetUsd) error('usdPart', 'La parte en USD no puede superar el monto de este pago.')
    if (payment.needsRate && !value.rate) error('rate', 'Selecciona o introduce la tasa para calcular los Bs.')
    if (payment.bsAmount > 99999999.99) error('overrideBs', 'El monto en Bs supera el máximo permitido por movimiento.')
    if (payment.creditedUsd <= 0) error(value.currency === 'mixed' ? 'usdPart' : 'amountUsd', 'El pago debe ser mayor que cero.')
    if (payment.remainingUsd < 0) error('overrideBs', 'El pago supera el saldo pendiente. Revisa los montos o la tasa.')
  })
}
