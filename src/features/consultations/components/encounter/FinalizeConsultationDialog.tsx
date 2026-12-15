import { Controller, useForm } from 'react-hook-form'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Stack } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { PendingSelectionFields, usePendingTemplates, type PendingSelection } from '@/features/workflow-settings'
import { useCan } from '@/features/identity'
type Props = { description: string; loading: boolean; onClose: () => void; onConfirm: (pending: PendingSelection[]) => void }
export function FinalizeConsultationDialog({ description, loading, onClose, onConfirm }: Props) {
  const query = usePendingTemplates()
  const { can } = useCan()
  const { control, handleSubmit } = useForm<{ pendingItems: PendingSelection[] }>({ defaultValues: { pendingItems: [] } })
  return <Dialog open fullWidth maxWidth="sm" onClose={loading ? undefined : onClose}>
    <DialogTitle>Finalizar consulta</DialogTitle>
    <DialogContent><Stack spacing={3}>
      <DialogContentText>{description}</DialogContentText>
      {can('catalogos:read') && <Controller name="pendingItems" control={control} render={({ field }) => <PendingSelectionFields value={field.value} onChange={field.onChange} disabled={loading} />} />}
    </Stack></DialogContent>
    <DialogActions><Button onClick={onClose} disabled={loading}>Cancelar</Button><AppButton variant="contained" loading={loading} disabled={can('catalogos:read') && (query.isLoading || query.isError)} onClick={handleSubmit((values) => onConfirm(values.pendingItems))}>Finalizar</AppButton></DialogActions>
  </Dialog>
}
