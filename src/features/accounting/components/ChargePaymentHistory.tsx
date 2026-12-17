import { Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material'
import type { FinancePaymentContext } from '../types/finance'
import { formatAmount, formatPaymentDate } from '../utils/accounting-format'
import { FinanceTransactionAmount } from './FinanceTransactionAmount'

type Props = { context: FinancePaymentContext; onPageChange: (page: number) => void; loading: boolean }
export function ChargePaymentHistory({ context, onPageChange, loading }: Props) {
  const pages = Math.max(1, Math.ceil(context.paymentCount / context.pageSize))
  return <Paper variant="outlined" sx={{ p: 1.75, bgcolor: 'background.default', display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}><Stack spacing={1.5} sx={{ minHeight: 0 }}>
    <Typography variant="body2" sx={{ fontWeight: 600 }}>Estado de la cuenta</Typography>
    <Stack spacing={0.75} sx={{ fontVariantNumeric: 'tabular-nums' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Total</Typography><Typography variant="caption">{formatAmount(context.totalUsd)} USD</Typography></Stack>
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}><Typography variant="caption" color="text.secondary">Abonado</Typography><Typography variant="caption">{formatAmount(context.collectedUsd)} USD</Typography></Stack>
      <Stack direction="row" sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 1, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption">Saldo pendiente</Typography><Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>{formatAmount(context.balanceUsd)} USD</Typography>
      </Stack>
    </Stack>
    <Divider />
    <Typography variant="caption" sx={{ fontWeight: 600 }}>Pagos anteriores ({context.paymentCount})</Typography>
    {!context.payments.length && <Typography variant="caption" color="text.secondary">Todavía no hay pagos registrados.</Typography>}
    <Stack spacing={1.5} sx={{ minHeight: 0, maxHeight: 320, overflowY: 'auto' }}>
      {context.payments.map((p) => <Stack key={p.id} spacing={0.25} sx={{ opacity: p.voided ? 0.6 : 1, pb: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="caption" sx={{ fontSize: 11 }}>{formatPaymentDate(p.paymentDate)} · #{p.id}</Typography>
          {p.voided && <Chip label="Anulado" size="small" />}
          {p.version > 1 && !p.voided && <Chip label="Editado" size="small" />}
        </Stack>
        <FinanceTransactionAmount {...p} compact />
        <Typography variant="caption" sx={{ fontSize: 11, overflowWrap: 'anywhere' }}>{p.paymentMethodName}{p.paymentReference ? ` · Ref. ${p.paymentReference}` : ''}</Typography>
      </Stack>)}
    </Stack>
    {pages > 1 && <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Button size="small" disabled={loading || context.page <= 1} onClick={() => onPageChange(context.page - 1)}>Anterior</Button>
      <Typography variant="caption">{context.page} / {pages}</Typography>
      <Button size="small" disabled={loading || context.page >= pages} onClick={() => onPageChange(context.page + 1)}>Siguiente</Button>
    </Stack>}
  </Stack></Paper>
}
