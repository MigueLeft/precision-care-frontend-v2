import { NumberTextField } from '@/components/ui/NumberTextField'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { usePaymentMethods } from '@/features/catalogs'
import { useCreateAccountingEntry } from '../hooks/useAccountingCatalog'
import { accountingEntrySchema } from '../schemas/accounting-catalog.schema'
import type { AccountingCatalogItem, AccountingEntryPayload } from '../types/catalog'
import { CatalogItemPicker } from './catalog/CatalogItemPicker'
import { PaymentDetailsFields } from './PaymentDetailsFields'
import { formatAmount } from '../utils/accounting-format'
import { hasRequiredPaymentReference } from '../utils/payment-reference'

type Props = { kind: 'income' | 'expense'; onClose: () => void }
export function AccountingEntryDialog({ kind, onClose }: Props) {
  const [selected, setSelected] = useState<AccountingCatalogItem | null>(null)
  const mutation = useCreateAccountingEntry(onClose)
  const methods = usePaymentMethods('accounting')
  const { control, handleSubmit, setValue, clearErrors } = useForm<AccountingEntryPayload>({ resolver: zodResolver(accountingEntrySchema.refine((value) => hasRequiredPaymentReference(methods.data ?? [], value.paymentMethodId, value.paymentReference), { path: ['paymentReference'], message: 'Indica la referencia o comprobante para este método.' })),
    defaultValues: { catalogItemId: 0, quantity: 1, unitAmount: 0, entryDate: '', paymentMethodId: 0, paymentReference: '' } })
  const quantity = useWatch({ control, name: 'quantity' })
  return <Dialog open fullWidth maxWidth="sm" onClose={mutation.isPending ? undefined : onClose}>
    <DialogTitle>Registrar {kind === 'expense' ? 'gasto' : 'venta de productos o servicios'}</DialogTitle>
    <form onSubmit={handleSubmit((payload) => mutation.mutate(payload))}>
      <DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
        <Controller name="catalogItemId" control={control} render={({ field, fieldState }) => <CatalogItemPicker kind={kind} value={selected} disabled={mutation.isPending} error={fieldState.error?.message}
          onChange={(item) => { setSelected(item); field.onChange(item?.id ?? 0); setValue('unitAmount', item?.unitAmount ?? 0) }} />} />
        <Controller name="quantity" control={control} render={({ field, fieldState }) => <NumberTextField {...field} label="Cantidad" required disabled={mutation.isPending}
          onChange={(event) => field.onChange(Number(event.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ htmlInput: { min: 1, max: 10000, step: 1 } }} />} />
        <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>Total: {formatAmount(Math.round((selected?.unitAmount ?? 0) * 100) * quantity / 100)} USD</Typography>
        <PaymentDetailsFields control={control} dateName="entryDate" disabled={mutation.isPending} onMethodChange={() => { setValue('paymentReference', ''); clearErrors('paymentReference') }} />
      </Stack></DialogContent>
      <DialogActions><Button onClick={onClose} disabled={mutation.isPending}>Cancelar</Button>
        <AppButton type="submit" variant="contained" loading={mutation.isPending} disabled={methods.isError || methods.isLoading || !methods.data?.some((method) => method.active)}>Registrar {kind === 'expense' ? 'gasto' : 'ingreso'}</AppButton>
      </DialogActions>
    </form>
  </Dialog>
}
