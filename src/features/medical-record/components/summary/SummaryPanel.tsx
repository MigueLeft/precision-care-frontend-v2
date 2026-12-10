import { Alert } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import type { Patient } from '@/features/patients'
import { ClinicalConsultationSummary, useCompletedConsultations } from '@/features/consultations'

export function SummaryPanel({ patient }: { patient: Patient }) {
  const query = useCompletedConsultations(patient.id)
  const [latest, previous] = query.data ?? []
  return <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
    {latest ? <ClinicalConsultationSummary consultation={latest} previous={previous} /> : <Alert severity="info">El resumen estará disponible al finalizar la primera consulta.</Alert>}
  </QueryBoundary>
}
