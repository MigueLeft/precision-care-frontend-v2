import { Button, Stack, Typography } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { useCan } from '@/features/identity'
import type { Specialist } from '../types'

type Props = { specialist: Specialist; onEdit: (specialist: Specialist) => void }
export function SpecialistPriceCell({ specialist, onEdit }: Props) {
  const { can } = useCan()
  return <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', minWidth: 200 }}>
    <Typography variant="body2" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{specialist.defaultAppointmentPrice == null ? 'Sin definir' : `${specialist.defaultAppointmentPrice.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`}</Typography>
    {can('especialistas:update') && <Button variant="outlined" size="small" startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />} sx={{ minHeight: 36, flexShrink: 0, whiteSpace: 'nowrap' }} onClick={(event) => { event.stopPropagation(); onEdit(specialist) }}>Ajustar</Button>}
  </Stack>
}
