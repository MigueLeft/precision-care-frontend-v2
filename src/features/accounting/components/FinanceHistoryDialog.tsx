import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useFinanceHistory } from '../hooks/useFinance'

const labels: Record<string, string> = { usd_amount: 'Monto USD', bs_amount: 'Monto Bs', rate: 'Tasa', credited_usd: 'Equivalente USD', payment_date: 'Fecha de pago', concept: 'Concepto', payment_method_name: 'Método', payment_reference: 'Referencia', voided: 'Anulado' }
export function FinanceHistoryDialog({ id, onClose }: { id: number; onClose: () => void }) {
  const query = useFinanceHistory(id)
  return <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
    <DialogTitle>Historial del movimiento #{id}</DialogTitle>
    <DialogContent><QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      <Stack spacing={2}>{query.data?.map((r) => <Paper key={r.id} variant="outlined" sx={{ p: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{r.reason}</Typography>
        <Typography variant="caption">{new Date(r.createdAt).toLocaleString('es-VE')} · Usuario #{r.actorId}</Typography>
        {Object.entries(labels).filter(([key]) => r.before[key] !== r.after[key]).map(([key, label]) => <Typography key={key} variant="body2">{label}: {String(r.before[key] ?? '—')} → {String(r.after[key] ?? '—')}</Typography>)}
      </Paper>)}</Stack>
    </QueryBoundary></DialogContent>
    <DialogActions><Button onClick={onClose}>Cerrar</Button></DialogActions>
  </Dialog>
}
