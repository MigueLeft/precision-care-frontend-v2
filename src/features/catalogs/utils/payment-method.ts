import type { PaymentMethod } from '../types/payment-method'

export function isCashPaymentMethod(name: string): boolean {
  return /\b(efectivo|cash)\b/.test(name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())
}
export function paymentMethodRequiresReference(method: PaymentMethod): boolean {
  return method.requiresReference ?? !isCashPaymentMethod(method.name)
}
