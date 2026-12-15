import { z } from 'zod'
export const pendingTemplateSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del grupo.').max(100),
  active: z.boolean(),
  items: z.array(z.object({ code: z.string().trim().min(1, 'Escribe la nomenclatura.').max(30), label: z.string().trim().min(1, 'Escribe la descripción.').max(150) })).min(1).max(50)
    .refine((items) => new Set(items.map((item) => item.code.toLowerCase())).size === items.length, 'Las nomenclaturas no pueden repetirse dentro del grupo.'),
})
export type PendingTemplateValues = z.infer<typeof pendingTemplateSchema>
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Usa un color hexadecimal de seis dígitos.')
export const calendarColorsSchema = z.object({ rescheduled_by_patient: color, rescheduled_by_clinic: color, scheduled: color, confirmed: color, in_progress: color, completed: color, cancelled_by_patient: color, cancelled_by_clinic: color, no_show: color })
