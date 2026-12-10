import { z } from 'zod'

export const paymentToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

export const pricingSchema = z.object({
  basePrice: z.number({ error: 'Ingresa un precio.' }).finite().min(0).max(99999999.99).multipleOf(0.01),
  discountPercent: z.number().finite().min(0).max(100).multipleOf(0.01),
})
export const paymentSchema = pricingSchema.extend({
  paymentMethodId: z.number().int().positive('Selecciona un método de pago.'),
  paymentReference: z.string().trim().min(1, 'Indica el número de referencia.').max(100),
  paymentDate: z.iso.date({ error: 'La fecha de pago es obligatoria y debe ser válida.' }).refine((value) => value <= paymentToday(), 'La fecha de pago no puede ser futura.'),
})
