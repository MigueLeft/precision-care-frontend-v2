import { NumberTextField } from '@/components/ui/NumberTextField'
import { Button, Paper, Stack, Typography } from '@mui/material'
import { CatalogItemPicker } from './catalog/CatalogItemPicker'
import type { CheckoutItem } from '../types/catalog'
import { formatAmount } from '../utils/accounting-format'

type Props = { value: CheckoutItem[]; onChange: (items: CheckoutItem[]) => void; disabled: boolean; appointmentTotal: number }
export function CheckoutItems({ value, onChange, disabled, appointmentTotal }: Props) {
  const extra = value.reduce((sum, item) => sum + Math.round(item.unitAmount * 100) * item.quantity, 0) / 100
  return <Stack spacing={2}>
    <Typography variant="h2">Productos y servicios adicionales</Typography>
    <CatalogItemPicker kind="income" value={null} disabled={disabled || value.length >= 50} onChange={(item) => {
      if (item && !value.some((row) => row.catalogItemId === item.id)) onChange([...value, { catalogItemId: item.id, name: item.name, quantity: 1, unitAmount: item.unitAmount }])
    }} />
    {value.map((item, index) => <Paper key={item.catalogItemId} variant="outlined" sx={{ p: 1.5 }}>
      <Stack spacing={1}>
        <Typography sx={{ fontWeight: 600 }}>{item.name} · {formatAmount(item.unitAmount)} USD</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
          <NumberTextField label="Cantidad" value={item.quantity} disabled={disabled} slotProps={{ htmlInput: { min: 1, max: 10000, step: 1 } }} onChange={(event) => onChange(value.map((row, i) => i === index ? { ...row, quantity: Number(event.target.value) } : row))} />
          <Typography sx={{ flex: 1, fontVariantNumeric: 'tabular-nums' }}>{formatAmount(Math.round(item.unitAmount * 100) * item.quantity / 100)} USD</Typography>
          <Button onClick={() => onChange(value.filter((_, i) => i !== index))} disabled={disabled}>Quitar</Button>
        </Stack>
      </Stack>
    </Paper>)}
    <Typography sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>Total a pagar: {formatAmount(Math.round(appointmentTotal * 100 + extra * 100) / 100)} USD</Typography>
  </Stack>
}
