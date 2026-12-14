import { z } from 'zod'
import { paymentSchema, paymentToday, pricingSchema } from './accounting.schema'

export const catalogItemSchema = z.object({ name: z.string().trim().min(1, 'Indica el nombre.').max(150), kind: z.enum(['product', 'service', 'expense']), unitAmount: pricingSchema.shape.basePrice, active: z.boolean() })
export const saleItemsSchema = z.array(z.object({ catalogItemId: z.number().int().positive(), quantity: z.number().int().min(1).max(10000), unitAmount: pricingSchema.shape.basePrice, name: z.string() }))
  .max(50).refine((items) => new Set(items.map((item) => item.catalogItemId)).size === items.length, 'No repitas un concepto.')
export const accountingEntrySchema = z.object({ catalogItemId: z.number().int().positive('Selecciona un concepto.'), quantity: z.number().int().min(1).max(10000), unitAmount: pricingSchema.shape.basePrice,
  entryDate: z.iso.date().refine((value) => value <= paymentToday(), 'La fecha no puede ser futura.'), paymentMethodId: paymentSchema.shape.paymentMethodId, paymentReference: paymentSchema.shape.paymentReference })
