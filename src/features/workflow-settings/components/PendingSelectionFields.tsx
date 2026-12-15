import { Alert, Checkbox, FormControlLabel, Stack, Typography } from '@mui/material'
import { usePendingTemplates } from '../hooks/useWorkflowSettings'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import type { PendingSelection } from '../types'
type Props = { value: PendingSelection[]; onChange: (value: PendingSelection[]) => void; disabled?: boolean }
export function PendingSelectionFields({ value, onChange, disabled }: Props) {
  const query = usePendingTemplates()
  return <Stack spacing={1}>
    <Typography variant="h3">Pendientes para la próxima consulta</Typography>
    <Typography variant="body2" color="text.secondary">Marca solo lo que quedará pendiente. Se mostrará antes de la próxima consulta hasta que se resuelva.</Typography>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.some((template) => template.active) && <Alert severity="info">No hay grupos activos. Puedes crearlos en Configuración → Pendientes.</Alert>}
      {query.data?.filter((template) => template.active).map((template) => <Stack key={template.id}>
        <Typography sx={{ fontWeight: 600, mt: 1 }}>{template.name}</Typography>
        {template.items.map((item) => {
          const selected = value.some((selection) => selection.templateId === template.id && selection.code === item.code)
          return <FormControlLabel key={item.code} label={`${item.code} · ${item.label}`} control={<Checkbox checked={selected} disabled={disabled} onChange={(_, checked) => onChange(checked ? [...value, { templateId: template.id, code: item.code }] : value.filter((selection) => selection.templateId !== template.id || selection.code !== item.code))} />} />
        })}
      </Stack>)}
    </QueryBoundary>
  </Stack>
}
