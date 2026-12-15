import { useState } from 'react'
import { Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useCan } from '@/features/identity'
import { usePendingTemplates } from '@/features/workflow-settings'
import { PendingTemplateDialog } from './PendingTemplateDialog'
import type { PendingTemplate } from '@/features/workflow-settings'
export function PendingTemplatesSettings() {
  const { can } = useCan()
  const query = usePendingTemplates()
  const [dialog, setDialog] = useState<{ template?: PendingTemplate } | null>(null)
  return <Stack spacing={2}>
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between' }}>
      <Stack spacing={1}><Typography variant="h2">Grupos de pendientes</Typography><Typography color="text.secondary">Checks que el médico selecciona al finalizar. Permanecen pendientes hasta que se marquen como resueltos.</Typography></Stack>
      {can('catalogos:create') && <Button variant="contained" sx={{ alignSelf: 'flex-start', flexShrink: 0 }} onClick={() => setDialog({})}>Crear grupo</Button>}
    </Stack>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.length ? <EmptyState message="Aún no hay grupos de pendientes. Crea uno y agrega sus checks." /> : query.data.map((template) => <Paper key={template.id} variant="outlined" sx={{ p: 2 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}><Typography variant="h3">{template.name}</Typography><Chip size="small" label={template.active ? 'Activo' : 'Inactivo'} variant="outlined" /></Stack>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>{template.items.map((item) => <Chip key={item.code} label={`${item.code} · ${item.label}`} variant="outlined" />)}</Stack>
          {can('catalogos:update') && <Button onClick={() => setDialog({ template })} sx={{ alignSelf: 'flex-start' }}>Editar grupo</Button>}
        </Stack>
      </Paper>)}
    </QueryBoundary>
    {dialog && <PendingTemplateDialog template={dialog.template} onClose={() => setDialog(null)} />}
  </Stack>
}
