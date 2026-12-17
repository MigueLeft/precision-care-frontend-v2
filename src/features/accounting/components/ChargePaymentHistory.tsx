import { Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material'
import type { FinancePaymentContext } from '../types/finance'
import { formatAmount, formatPaymentDate } from '../utils/accounting-format'
import { FinanceTransactionAmount } from './FinanceTransactionAmount'

type Props = { context: FinancePaymentContext; onPageChange: (page: number) => void; loading: boolean }
export function ChargePaymentHistory({ context, onPageChange, loading }: Props) {
  const pages = Math.max(1, Math.ceil(context.paymentCount / context.pageSize))
  return <Paper variant="outlined" sx={{ p: 2 }}><Stack spacing={2}>
    <Typography variant="h3">Estado de la cuenta</Typography>
    <Stack spacing={0.5}>
      <Typography>Total: {formatAmount(context.totalUsd)} USD</Typography>
      <Typography>Abonado: {formatAmount(context.collectedUsd)} USD</Typography>
      <Typography sx={{ fontWeight: 600, color: 'primary.main' }}>Saldo pendiente: {formatAmount(context.balanceUsd)} USD</Typography>
    </Stack>
    <Divider />
    <Typography variant="h3">Pagos anteriores ({context.paymentCount})</Typography>
    {!context.payments.length && <Typography variant="body2" color="text.secondary">Todavía no hay pagos registrados.</Typography>}
    <Stack spacing={2} sx={{ maxHeight: 320, overflowY: 'auto' }}>
      {context.payments.map((p) => <Stack key={p.id} spacing={0.5} sx={{ opacity: p.voided ? 0.6 : 1 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="caption">{formatPaymentDate(p.paymentDate)} · #{p.id}</Typography>
          {p.voided && <Chip label="Anulado" size="small" />}
          {p.version > 1 && !p.voided && <Chip label="Editado" size="small" />}
        </Stack>
        <FinanceTransactionAmount {...p} />
        <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>{p.paymentMethodName}{p.paymentReference ? ` · Ref. ${p.paymentReference}` : ''}</Typography>
      </Stack>)}
    </Stack>
    {pages > 1 && <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Button size="small" disabled={loading || context.page <= 1} onClick={() => onPageChange(context.page - 1)}>Anterior</Button>
      <Typography variant="caption">{context.page} / {pages}</Typography>
      <Button size="small" disabled={loading || context.page >= pages} onClick={() => onPageChange(context.page + 1)}>Siguiente</Button>
    </Stack>}
  </Stack></Paper>
}
