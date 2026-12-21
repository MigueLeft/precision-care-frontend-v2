import { Divider, Paper, Stack, Typography } from '@mui/material'
import type { FinancePaymentFormValues } from '../schemas/finance.schema'
import type { FinanceCatalog, FinanceCheckoutContext } from '../types/finance'
import { paymentEquivalent, roundMoney } from '../hooks/useFinancePaymentForm'
import { formatAmount } from '../utils/accounting-format'

type Props = { values: FinancePaymentFormValues; context: FinanceCheckoutContext; catalogs: FinanceCatalog[]; methods: { id: number; name: string }[]; balance: number }
export function FinancePaymentSummary({ values: v, context, catalogs, methods, balance }: Props) {
  const method = (id: number | null) => methods.find(m => m.id === id)?.name ?? '—'
  return <Paper variant="outlined" sx={{ p: 2 }}><Stack spacing={1.5}>
    <Typography sx={{ fontWeight: 600 }}>{v.concept}</Typography>
    <Typography>Concepto original: {context.concept} · {formatAmount(context.baseTotalUsd)} USD</Typography>
    {context.items.map(i => <Typography key={i.id} variant="body2">{i.quantity} × {i.name} a {formatAmount(i.unitPriceUsd)} USD · {formatAmount(i.quantity * i.unitPriceUsd)} USD · Registrado</Typography>)}
    {v.items.map((i, index) => <Typography key={index} variant="body2">{i.quantity} × {catalogs.find(c => c.id === i.catalogId)?.name} a {formatAmount(i.unitPriceUsd)} USD · {formatAmount(i.quantity * i.unitPriceUsd)} USD</Typography>)}
    <Typography>Total de la cuenta: {formatAmount(balance + context.collectedUsd)} USD</Typography>
    <Typography>Cobrado anteriormente: {formatAmount(context.collectedUsd)} USD</Typography>
    <Typography>Saldo a pagar: {formatAmount(balance)} USD</Typography>
    <Divider />
    <Typography sx={{ fontWeight: 600 }}>{v.settlementMode === 'full' ? 'Pago completo' : 'Abono'} · {v.paymentDate}</Typography>
    {v.paymentReference && <Typography variant="body2">Referencia: {v.paymentReference}</Typography>}
    {v.usdAmount > 0 && <Typography>{formatAmount(v.usdAmount)} USD · {method(v.usdPaymentMethodId)}</Typography>}
    {v.bsAmount > 0 && <>
      <Typography>{formatAmount(v.bsAmount)} Bs · {method(v.bsPaymentMethodId)}</Typography>
      <Typography variant="body2">Equivalente: {formatAmount(v.rate ? v.bsAmount / v.rate : 0)} USD · Tasa: {v.rate} Bs/USD</Typography>
    </>}
    <Divider />
    <Typography sx={{ fontWeight: 600 }}>Pago actual: {formatAmount(paymentEquivalent(v))} USD</Typography>
    <Typography sx={{ fontWeight: 600 }}>Saldo final: {formatAmount(roundMoney(balance - paymentEquivalent(v)))} USD</Typography>
  </Stack></Paper>
}
