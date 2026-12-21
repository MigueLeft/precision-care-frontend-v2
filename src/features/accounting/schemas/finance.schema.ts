import { z } from 'zod'

const money = z.number().finite().min(0).max(99999999.99).multipleOf(0.01)
export const financePaymentFormSchema = z.object({
  concept: z.string().trim().min(1, 'Indica el concepto.').max(300),
  usdAmount: money,
  bsAmount: money,
  rate: z.number().finite().positive('La tasa debe ser positiva.').max(99999999).multipleOf(0.000001).nullable(),
  rateCatalogId: z.number().nullable(),
  expenseCatalogId: z.number().nullable(),
  usdPaymentMethodId: z.number().int().nonnegative().nullable(),
  bsPaymentMethodId: z.number().int().nonnegative().nullable(),
  settlementMode: z.enum(['partial', 'full']),
  currency: z.enum(['usd', 'bs', 'mixed']),
  bsEquivalentUsd: money,
  items: z.array(z.object({
    catalogId: z.number().int().positive('Selecciona un producto o servicio.'),
    quantity: z.number().int().min(1, 'La cantidad debe ser mayor que cero.').max(9999),
    unitPriceUsd: money,
  }).refine(v => v.quantity * v.unitPriceUsd <= 99999999.99, { message: 'El subtotal excede el máximo permitido.', path: ['unitPriceUsd'] })).max(100),
  paymentDate: z.iso.date('Selecciona una fecha válida.'),
  paymentReference: z.string().trim().max(100).optional(),
  reason: z.string().trim().max(500),
}).refine(v => v.usdAmount > 0 || v.bsAmount > 0, { message: 'Indica al menos un monto mayor que cero.', path: ['usdAmount'] })
  .refine(v => v.bsAmount === 0 || v.rate !== null, { message: 'Introduce la tasa manual para el pago en Bs.', path: ['rate'] })
  .refine(v => v.usdAmount === 0 || !!v.usdPaymentMethodId, { message: 'Selecciona el método de pago en USD.', path: ['usdPaymentMethodId'] })
  .refine(v => v.bsAmount === 0 || !!v.bsPaymentMethodId, { message: 'Selecciona el método de pago en Bs.', path: ['bsPaymentMethodId'] })
  .refine(v => v.currency === 'bs' || v.usdAmount > 0, { message: 'Indica el monto recibido en USD.', path: ['usdAmount'] })
  .refine(v => v.currency === 'usd' || v.bsAmount > 0, { message: 'Indica el monto recibido en Bs.', path: ['bsAmount'] })
export type FinancePaymentFormValues = z.infer<typeof financePaymentFormSchema>
