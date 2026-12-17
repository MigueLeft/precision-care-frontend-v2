import { useState } from 'react'
import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useFinanceReport } from '../hooks/useFinance'
import { currentMonthRange, formatAmount } from '../utils/accounting-format'
import { AccountingBreakdown } from './AccountingBreakdown'

export function FinanceAudit() {
  const [dates, setDates] = useState(currentMonthRange)
  const valid = !!dates.from && !!dates.to && dates.from <= dates.to
  const query = useFinanceReport({ ...dates, page: 1, pageSize: 25 }, valid)
  const summary = query.data?.items ?? []
  return <Stack spacing={2.5}>
    <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }}>
      {(['from', 'to'] as const).map((name) => <TextField key={name} type="date" label={name === 'from' ? 'Desde' : 'Hasta (inclusive)'} value={dates[name]} onChange={(e) => setDates({ ...dates, [name]: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} />)}
      <Button onClick={() => setDates(currentMonthRange())}>Mes actual</Button>
    </Stack>
    <Typography color="text.secondary">Importes efectivamente recibidos o pagados por fecha de pago. Los equivalentes usan la tasa guardada en cada movimiento.</Typography>
    {!valid ? <Alert severity="warning">Selecciona un rango de fechas válido.</Alert> : <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {(['appointment', 'sale', 'expense'] as const).map((kind) => {
        const row = summary.find((r) => r.kind === kind)
        return <Paper key={kind} variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h2">{kind === 'appointment' ? 'Ingresos por citas' : kind === 'sale' ? 'Ingresos por productos / servicios' : 'Gastos'}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ mt: 2 }}>
            <Typography sx={{ fontWeight: 600 }}>{formatAmount(row?.usdAmount ?? 0)} USD</Typography>
            <Typography sx={{ fontWeight: 600 }}>{formatAmount(row?.bsAmount ?? 0)} Bs</Typography>
            <Typography color="text.secondary">Equivalente: {formatAmount(row?.equivalentUsd ?? 0)} USD · {row?.count ?? 0} movimientos</Typography>
          </Stack>
        </Paper>
      })}
      <Typography variant="body2">Consulta el detalle de cada ingreso y gasto, su moneda y sus ediciones en Transacciones y gastos.</Typography>
      {query.data && <>
        <Paper variant="outlined" sx={{ p: 2 }}><Typography variant="h2">Cuentas por cobrar de citas</Typography><Typography sx={{ mt: 1, fontWeight: 600 }}>{formatAmount(query.data.receivables.amount)} USD · {query.data.receivables.count} citas pendientes</Typography></Paper>
        {query.data.receivables.unpricedCount > 0 && <Alert severity="warning">Hay {query.data.receivables.unpricedCount} citas sin precio; sus importes aún no se incluyen.</Alert>}
        <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2}>
          <AccountingBreakdown title="Ingresos por especialista (equivalente USD)" rows={query.data.specialists} />
          <AccountingBreakdown title="Ingresos por método (equivalente USD)" rows={query.data.methods} />
        </Stack>
      </>}
    </QueryBoundary>}
  </Stack>
}
