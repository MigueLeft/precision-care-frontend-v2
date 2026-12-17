import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useFinanceMutation } from '../hooks/useFinance'
import { voidFinancePayment } from '../services/finance.service'
import type { FinancePayment } from '../types/finance'
import { FinanceTransactionAmount } from './FinanceTransactionAmount'

const schema = z.object({ reason: z.string().trim().min(5, 'Explica el motivo con al menos 5 caracteres.').max(500) })
export function FinanceVoidPaymentDialog({ payment, onClose }: { payment: FinancePayment; onClose: () => void }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { reason: '' } })
  const save = useFinanceMutation((v: z.infer<typeof schema>) => voidFinancePayment(payment.id, { ...v, version: payment.version }), 'Movimiento anulado; saldo y auditoría actualizados', onClose)
  return <Dialog open fullWidth maxWidth="sm" onClose={save.isPending ? undefined : onClose}>
    <DialogTitle>Anular movimiento #{payment.id}</DialogTitle>
    <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
      <Typography sx={{ fontWeight: 600 }}>{payment.concept}</Typography><FinanceTransactionAmount {...payment} />
      <Alert severity="warning">Se conservarán el movimiento original y el motivo en el historial. {payment.chargeId ? 'Su importe volverá al saldo pendiente de esta cuenta.' : 'El gasto dejará de contarse en la contabilidad.'}</Alert>
      <Controller name="reason" control={form.control} render={({ field, fieldState }) => <TextField {...field} label="Motivo de la anulación" required multiline minRows={3} disabled={save.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} />} />
    </Stack></DialogContent>
    <DialogActions><Button disabled={save.isPending} onClick={onClose}>Cancelar</Button><AppButton variant="contained" color="error" loading={save.isPending} onClick={form.handleSubmit((v) => save.mutate(v))}>Anular movimiento</AppButton></DialogActions>
  </Dialog>
}
