import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { PricingFields } from '@/components/ui/PricingFields'
import { usePaymentMethods } from '@/features/catalogs'
import { usePayAppointment, useUpdateAppointmentPricing } from '../hooks/useAccounting'
import { paymentSchema } from '../schemas/accounting.schema'
import type { AccountingAppointment, PaymentPayload } from '../types'

import { saleItemsSchema } from '../schemas/accounting-catalog.schema'
import type { CheckoutItem } from '../types/catalog'
import { CheckoutItems } from './CheckoutItems'
import { PaymentDetailsFields } from './PaymentDetailsFields'
import { hasRequiredPaymentReference } from '../utils/payment-reference'

type PaymentFormValues = Omit<PaymentPayload, 'items'> & { items: CheckoutItem[] }
type Props = { appointment: AccountingAppointment; mode: 'pay' | 'price'; onClose: () => void }

export function PaymentDialog({ appointment, mode, onClose }: Props) {
  const paying = mode === 'pay'
  const methods = usePaymentMethods('accounting', paying)
  const { control, handleSubmit, setValue, clearErrors } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema.extend({
      items: saleItemsSchema,
      paymentMethodId: paying ? paymentSchema.shape.paymentMethodId : z.number(),
      paymentDate: paying ? paymentSchema.shape.paymentDate : z.string(),
      paymentReference: paying ? paymentSchema.shape.paymentReference : z.string(),
    }).refine((value) => !paying || hasRequiredPaymentReference(methods.data ?? [], value.paymentMethodId, value.paymentReference), { path: ['paymentReference'], message: 'Indica la referencia o comprobante para este método.' })),
    defaultValues: { basePrice: appointment.basePrice ?? undefined, discountPercent: appointment.discountPercent, paymentMethodId: 0, paymentDate: '', paymentReference: '', items: [] },
  })
  const pay = usePayAppointment(onClose)
  const price = useUpdateAppointmentPricing(onClose)
  const pending = pay.isPending || price.isPending
  const available = methods.data?.filter((method) => method.active) ?? []
  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{paying ? 'Registrar pago' : 'Ajustar precio'} · Cita #{appointment.id}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          <Typography>{appointment.patientName} · {appointment.specialistName ?? 'Sin especialista'}</Typography>
          <Typography color="text.secondary">Importes en USD</Typography>
          <PricingFields control={control} totalLabel="Total de la cita" disabled={pending || paying || appointment.basePrice !== null} />
          {paying && <>
            <Controller name="items" control={control} render={({ field, fieldState }) => <Stack spacing={1}>
              <CheckoutItems value={field.value} onChange={field.onChange} disabled={pending} appointmentTotal={appointment.total ?? 0} />
              {fieldState.error && <Typography color="error.main">Revisa las cantidades: deben ser enteras entre 1 y 10.000.</Typography>}
            </Stack>} />
            <PaymentDetailsFields control={control} dateName="paymentDate" disabled={pending} onMethodChange={() => { setValue('paymentReference', ''); clearErrors('paymentReference') }} />
          </>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={pending}>Cancelar</Button>
        <AppButton variant="contained" loading={pending} disabled={paying && (methods.isError || available.length === 0)}
          onClick={handleSubmit((payload) => paying ? pay.mutate({ id: appointment.id, payload }) : price.mutate({ id: appointment.id, payload: { basePrice: payload.basePrice, discountPercent: payload.discountPercent } }))}>
          {paying ? 'Confirmar pago' : 'Guardar precio'}
        </AppButton>
      </DialogActions>
    </Dialog>
  )
}
