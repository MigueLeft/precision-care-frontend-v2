import { Stack, Typography } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { usePatientLegacyHistory } from '@/features/patients'

export function LegacyConsultationNotes({ patientId }: { patientId: number }) {
  const query = usePatientLegacyHistory(patientId)
  const history = query.data
  const fields = history ? [
    ['Enfermedad actual', history.currentIllness], ['Nota evolutiva', history.evolution],
    ['Plan diagnóstico', history.diagnosticPlan], ['Plan de tratamiento', history.treatmentPlan],
    ['Diagnósticos actuales', history.problems?.actuales.join('\n')], ['Diagnósticos previos', history.problems?.previos.join('\n')],
    ['Síntomas', history.symptoms?.map((item) => [item.name, item.category, item.severity, item.frequency, item.duration, item.notes, item.reportedAt].filter(Boolean).join(' · ')).join('\n')],
  ] : []
  return <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
    <Stack spacing={2}>
      {!fields.some(([, value]) => value?.trim()) && <EmptyState message="Sin notas del sistema anterior." />}
      {fields.filter(([, value]) => value?.trim()).map(([label, value]) => <Stack key={label} spacing={0.5}>
        <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
        <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value}</Typography>
      </Stack>)}
    </Stack>
  </QueryBoundary>
}
