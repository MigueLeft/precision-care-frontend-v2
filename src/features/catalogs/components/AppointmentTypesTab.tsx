import { useState } from 'react'
import { Button, Chip, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { useCan, useSpecialistsLookup } from '@/features/identity'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useAppointmentTypes } from '../hooks/useAppointmentTypes'
import { AppointmentTypeForm } from './AppointmentTypeForm'
import type { AppointmentTypeCatalog } from '../services/appointment-types.service'

export function AppointmentTypesTab() {
  const { can } = useCan()
  const query = useAppointmentTypes()
  const specialists = useSpecialistsLookup()
  const [specialistId, setSpecialistId] = useState(0)
  const [editing, setEditing] = useState<AppointmentTypeCatalog | 'new' | null>(null)
  return <Stack spacing={2}>
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="h2">Tipos de cita</Typography>
      {can('catalogos:create') && <Button variant="contained" onClick={() => setEditing('new')}>Agregar tipo</Button>}
    </Stack>
    <Typography color="text.secondary">Los tipos inactivos se conservan en las citas existentes.</Typography>
    <TextField select label="Especialista" value={specialistId} onChange={(e) => setSpecialistId(Number(e.target.value))} sx={{ maxWidth: 420 }}>
      <MenuItem value={0}>Todos los especialistas</MenuItem>{specialists.data?.map((s) => <MenuItem key={s.id} value={s.id}>{s.name} {s.lastName}</MenuItem>)}
    </TextField>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!query.data?.length && <EmptyState message="Todavía no hay tipos de cita." />}
      {specialistId > 0 && !query.data?.some((item) => item.specialistIds.includes(specialistId)) && <EmptyState message="Este especialista no tiene tipos de cita asignados." />}
      {query.data?.filter((item) => !specialistId || item.specialistIds.includes(specialistId)).map((item) => <Paper key={item.id} variant="outlined" sx={{ p: 2 }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <Stack sx={{ flex: 1 }}><Typography sx={{ fontWeight: 600 }}>{item.name}</Typography><Typography variant="caption">{specialists.data?.filter((s) => item.specialistIds.includes(s.id)).map((s) => `${s.name} ${s.lastName}`).join(' · ')}</Typography></Stack>
          <Chip size="small" label={item.active ? 'Activo' : 'Inactivo'} />
          {can('catalogos:update') && <Button onClick={() => setEditing(item)}>Editar</Button>}
        </Stack>
      </Paper>)}
    </QueryBoundary>
    {editing && <AppointmentTypeForm item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
  </Stack>
}
