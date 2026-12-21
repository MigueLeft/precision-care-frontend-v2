import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useFinanceHistory } from '../hooks/useFinance'

const currencyLabels: Record<string, string> = { usd_payment_method_name: 'Método USD', bs_payment_method_name: 'Método Bs', settlement_mode: 'Modalidad' }
const displayValue = (key: string, value: unknown) => key === 'settlement_mode' && value
  ? value === 'full' ? 'Pago completo' : 'Abono' : String(value ?? '—')
function itemDescription(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const item = value as Record<string, unknown>
  return `${String(item.quantity)} × ${String(item.name)} · ${String(item.unit_price_usd)} USD por unidad`
}

const labels: Record<string, string> = { usd_amount: 'Monto USD', bs_amount: 'Monto Bs', rate: 'Tasa', credited_usd: 'Equivalente USD', payment_date: 'Fecha de pago', concept: 'Concepto', payment_method_name: 'Método', payment_reference: 'Referencia', voided: 'Anulado' }
export function FinanceHistoryDialog({ id, onClose }: { id: number; onClose: () => void }) {
  const query = useFinanceHistory(id)
  return <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
    <DialogTitle>Historial del movimiento #{id}</DialogTitle>
    <DialogContent><QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      <Stack spacing={2}>{query.data?.map((r) => <Paper key={r.id} variant="outlined" sx={{ p: 2 }}>
        <Typography sx={{ fontWeight: 600 }}>{r.reason}</Typography>
        <Typography variant="caption">{new Date(r.createdAt).toLocaleString('es-VE')} · Usuario #{r.actorId}</Typography>
        {Object.entries({ ...labels, ...currencyLabels }).filter(([key]) => r.before[key] !== r.after[key]).map(([key, label]) => <Typography key={key} variant="body2">{label}: {displayValue(key, r.before[key])} → {displayValue(key, r.after[key])}</Typography>)}
        {Array.isArray(r.after.items) && r.after.items.map((item: unknown, index: number) => <Typography key={index} variant="body2">Adicional: {itemDescription(item)}</Typography>)}
      </Paper>)}</Stack>
    </QueryBoundary></DialogContent>
    <DialogActions><Button onClick={onClose}>Cerrar</Button></DialogActions>
  </Dialog>
}
