import { useState } from 'react'
import { Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { useCan } from '@/features/identity'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useAppointmentTypes } from '../hooks/useAppointmentTypes'
import { AppointmentTypeForm } from './AppointmentTypeForm'
import type { AppointmentTypeCatalog } from '../services/appointment-types.service'

export function AppointmentTypesTab() {
  const { can } = useCan()
  const query = useAppointmentTypes()
  const [editing, setEditing] = useState<AppointmentTypeCatalog | 'new' | null>(null)
  return <Stack spacing={2}>
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="h2">Tipos de cita</Typography>
      {can('catalogos:create') && <Button variant="contained" onClick={() => setEditing('new')}>Agregar tipo</Button>}
    </Stack>
    <Typography color="text.secondary">Los tipos inactivos se conservan en las citas existentes.</Typography>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.length && <EmptyState message="Todavía no hay tipos de cita." />}
      {query.data?.map((item) => <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Typography sx={{ flex: 1, fontWeight: 600 }}>{item.name}</Typography>
          <Chip size="small" label={item.active ? 'Activo' : 'Inactivo'} />
          {can('catalogos:update') && <Button onClick={() => setEditing(item)}>Editar</Button>}
        </Stack>
      </Paper>)}
    </QueryBoundary>
    {editing && <AppointmentTypeForm item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
  </Stack>
}
