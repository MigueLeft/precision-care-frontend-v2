import { paymentMethodRequiresReference, type PaymentMethod } from '@/features/catalogs'

export function hasRequiredPaymentReference(methods: PaymentMethod[], methodId: number, reference: string): boolean {
  const method = methods.find((item) => item.id === methodId)
  return !method || !paymentMethodRequiresReference(method) || !!reference.trim()
}
