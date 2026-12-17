import { z } from 'zod'

const money = z.number().finite().min(0).max(99999999.99).multipleOf(0.01)
export const financePaymentFormSchema = z.object({
  concept: z.string().trim().min(1, 'Indica el concepto.').max(300),
  usdAmount: money,
  bsAmount: money,
  rate: z.number().finite().positive('La tasa debe ser positiva.').max(99999999).multipleOf(0.000001).nullable(),
  rateCatalogId: z.number().nullable(),
  expenseCatalogId: z.number().nullable(),
  paymentReference: z.string().trim().max(100).optional(),
  paymentMethodId: z.number().int().positive('Selecciona un método de pago.'),
  paymentDate: z.iso.date('Selecciona una fecha válida.'),
  reason: z.string().trim().max(500),
}).refine(v => v.usdAmount > 0 || v.bsAmount > 0, { message: 'Indica al menos un monto mayor que cero.', path: ['usdAmount'] })
  .refine(v => v.bsAmount === 0 || v.rate !== null, { message: 'Selecciona una tasa o introduce una manual.', path: ['rate'] })
export type FinancePaymentFormValues = z.infer<typeof financePaymentFormSchema>
