import { Controller, useForm } from 'react-hook-form'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { useVoidAccountingEntry } from '../hooks/useAccountingCatalog'
import type { AccountingEntry } from '../types/catalog'

export function VoidEntryDialog({ entry, onClose }: { entry: AccountingEntry; onClose: () => void }) {
  const mutation = useVoidAccountingEntry(onClose)
  const { control, handleSubmit } = useForm({ defaultValues: { reason: '' } })
  return <Dialog open fullWidth maxWidth="sm" onClose={mutation.isPending ? undefined : onClose}>
    <DialogTitle>Anular movimiento · {entry.name}</DialogTitle>
    <form onSubmit={handleSubmit(({ reason }) => mutation.mutate({ id: entry.id, reason }))}>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        <Alert severity="info">El movimiento se conservará en el historial y dejará de afectar los totales.</Alert>
        <Controller name="reason" control={control} rules={{ validate: (value) => value.trim().length >= 5 || 'Explica el motivo (mínimo 5 caracteres).', maxLength: 500 }}
          render={({ field, fieldState }) => <TextField {...field} label="Motivo" multiline minRows={3} error={!!fieldState.error} helperText={fieldState.error?.message} disabled={mutation.isPending} fullWidth />} />
      </Stack></DialogContent>
      <DialogActions><Button onClick={onClose} disabled={mutation.isPending}>Cancelar</Button><AppButton type="submit" color="error" loading={mutation.isPending}>Anular movimiento</AppButton></DialogActions>
    </form>
  </Dialog>
}
