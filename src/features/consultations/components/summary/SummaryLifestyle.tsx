import { Stack } from '@mui/material'
import { SectionCard } from '@/components/ui/SectionCard'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { useLifestyleByPatient, LifeEssential8Card, LifeEssential8Empty, ClinicalRiskScoresCard } from '@/features/lifestyle'
import { useIntakeResponsesByPatient } from '@/features/intake-responses'
import type { Consultation } from '../../types'

export function SummaryLifestyle({ consultation }: { consultation: Consultation }) {
  const query = useLifestyleByPatient(consultation.patientId)
  const responses = useIntakeResponsesByPatient(consultation.patientId)
  const cutoff = consultation.endAt ?? consultation.startAt
  const latest = [...(query.data ?? [])].sort((a, b) => b.assessmentDate.localeCompare(a.assessmentDate) || b.id - a.id)
    .find((item) => new Date(item.assessmentDate) <= new Date(cutoff) && new Date(item.createdAt) <= new Date(cutoff) && new Date(item.updatedAt) <= new Date(cutoff))
  const response = responses.data?.find((item) => item.completed && item.completedAt && item.completedAt <= cutoff &&
    (latest?.intakeResponseId ? item.id === latest.intakeResponseId : /\bim\s*1\b|ingreso m[eé]dico/i.test(item.intakeName ?? '')))
  const scores = (response?.results ?? []).filter((result) => result.destinationType === 'custom' && result.destinationField)
  return <SectionCard title="Resumen de los puntajes de estilo de vida">
    <QueryBoundary isLoading={query.isLoading || responses.isLoading} isError={query.isError || responses.isError} error={query.error ?? responses.error}>
      <Stack spacing={2}>
        {latest ? <LifeEssential8Card assessment={latest} /> : <LifeEssential8Empty />}
        <ClinicalRiskScoresCard scores={scores.map((score) => ({ name: score.name, destinationField: score.destinationField!, score: score.score, interpretation: score.interpretation }))} />
      </Stack>
    </QueryBoundary>
  </SectionCard>
}
