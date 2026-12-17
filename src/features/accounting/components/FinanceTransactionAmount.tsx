import { Stack, Typography } from '@mui/material'
import { formatAmount } from '../utils/accounting-format'

type Props = { usdAmount: number; bsAmount: number; rate: number | null; creditedUsd: number; compact?: boolean }
export function FinanceTransactionAmount({ usdAmount, bsAmount, rate, creditedUsd, compact = false }: Props) {
  return <Stack spacing={0.25} sx={{ fontVariantNumeric: 'tabular-nums' }}>
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {bsAmount > 0 && <Typography variant={compact ? 'caption' : 'body1'} sx={{ fontWeight: 600 }}>{formatAmount(bsAmount)} Bs</Typography>}
      {(usdAmount > 0 || bsAmount === 0) && <Typography variant={compact ? 'caption' : 'body1'} sx={{ fontWeight: 600 }}>{bsAmount > 0 ? '+ ' : ''}{formatAmount(usdAmount)} USD</Typography>}
    </Stack>
    {bsAmount > 0 && <>
      <Typography variant="caption" sx={{ fontSize: compact ? 11 : undefined }}>Tasa: {rate?.toLocaleString('es-VE', { maximumFractionDigits: 6 }) ?? '—'} Bs/USD</Typography>
      <Typography variant="caption" sx={{ fontSize: compact ? 11 : undefined }}>Equivalente: {formatAmount(creditedUsd)} USD</Typography>
    </>}
  </Stack>
}
