import { useState } from 'react'
import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { EmptyState } from '@/components/EmptyState'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { ConsultationNotesEditor, useCompletedConsultations, type Consultation } from '@/features/consultations'
import { hasPermission, useMe } from '@/features/identity'
import { usePatientLegacyHistory } from '@/features/patients'
import { buildClinicalNotes } from './clinical-notes'
import { ClinicalNoteCard } from './ClinicalNoteCard'

export function ClinicalNotesPanel({ patientId }: { patientId: number }) {
  const [source, setSource] = useState<'consultation' | 'legacy'>('consultation')
  const [editing, setEditing] = useState<Consultation | null>(null)
  const { data: me } = useMe()
  const consultations = useCompletedConsultations(patientId)
  const legacy = usePatientLegacyHistory(patientId)
  const entries = buildClinicalNotes(consultations.data ?? [], legacy.data).filter((entry) => entry.source === source)
  const query = source === 'legacy' ? legacy : consultations
  return <Stack spacing={2}>
    <ToggleButtonGroup exclusive value={source} onChange={(_, value: typeof source | null) => { if (value) setSource(value) }} aria-label="Origen de las notas">
      <ToggleButton value="consultation">Notas de consultas</ToggleButton>
      <ToggleButton value="legacy">Sistema anterior</ToggleButton>
    </ToggleButtonGroup>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!entries.length && <EmptyState message="Sin notas registradas." />}
      {entries.map((entry) => {
        const consultation = consultations.data?.find((item) => item.id === entry.consultationId)
        const canEdit = consultation && hasPermission(me, 'consultas:update') &&
          (me?.specialistId == null || me.specialistId === consultation.specialistId)
        return <ClinicalNoteCard key={entry.key} entry={entry} action={canEdit && <AppButton size="small" onClick={() => setEditing(consultation)}>Editar notas</AppButton>} />
      })}
    </QueryBoundary>
    {editing && <ConsultationNotesEditor key={editing.id} consultation={editing} onClose={() => setEditing(null)} />}
  </Stack>
}
