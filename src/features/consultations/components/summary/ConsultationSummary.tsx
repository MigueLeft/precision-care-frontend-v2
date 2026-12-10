import { Alert, Chip, Stack, Typography } from '@mui/material'
import { SectionCard } from '@/components/ui/SectionCard'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useConsultationDiseases } from '../../hooks/useConsultationDiseases'
import { useConsultationMedications } from '../../hooks/useConsultationMedications'
import { usePreviousConsultation } from '../../hooks/usePreviousConsultation'
import { DISEASE_STATUS_LABELS, DISEASE_STATUS_COLORS } from '../../utils/consultation-format'
import { SummaryLifestyle } from './SummaryLifestyle'
import { SummaryMeasurements } from './SummaryMeasurements'
import { SummaryLaboratories } from './SummaryLaboratories'
import type { Consultation } from '../../types'

export function ConsultationSummary({ consultation }: { consultation: Consultation }) {
  const history = usePreviousConsultation(consultation)
  const { previous } = history
  return <QueryBoundary isLoading={history.isLoading} isError={history.isError} error={history.error}>
    {previous ? <ClinicalConsultationSummary consultation={previous} comparison={consultation} title="Resumen de la consulta anterior" /> : <Alert severity="info">No hay una consulta anterior finalizada.</Alert>}
  </QueryBoundary>
}

type SummaryProps = { consultation: Consultation; previous?: Consultation; comparison?: Consultation; title?: string }
export function ClinicalConsultationSummary({ consultation, previous, comparison, title = 'Resumen de la última consulta' }: SummaryProps) {
  const diseases = useConsultationDiseases(consultation.id)
  // Dentro de la consulta, el tratamiento reúne los medicamentos vigentes del
  // paciente, incluidas las altas y suspensiones de la consulta abierta.
  const medications = useConsultationMedications(comparison?.id ?? consultation.id)
  const active = medications.data?.filter((item) => item.status === 'current') ?? []
  return (
    <Stack spacing={3}>
      <Typography variant="h6">{title} · {new Date(consultation.startAt).toLocaleDateString('es-VE')}</Typography>

        <SummaryMeasurements consultation={consultation} previous={previous} compact />
        <SectionCard title="Tratamiento actual · medicamentos activos">
          <QueryBoundary isLoading={medications.isLoading} isError={medications.isError} error={medications.error}>
            {!active.length && <EmptyState message="Sin medicamentos activos." />}
            <Stack spacing={1.5}>{active.map((item) => <Stack key={item.id}>
              <Typography sx={{ fontWeight: 600 }}>{item.brandName ?? item.genericName ?? 'Medicamento'}</Typography>
              <Typography variant="body2" color="text.secondary">{[item.dose, item.frequency, item.duration].filter(Boolean).join(' · ')}</Typography>
            </Stack>)}</Stack>
          </QueryBoundary>
        </SectionCard>
        <SectionCard title="Diagnósticos">
          <QueryBoundary isLoading={diseases.isLoading} isError={diseases.isError} error={diseases.error}>
            {!diseases.data?.length && <EmptyState message="Sin diagnósticos registrados." />}
            <Stack spacing={1}>{diseases.data?.map((item) => <Stack key={item.id} direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
              <Typography>{item.name ?? 'Diagnóstico'}</Typography>
              <Chip size="small" label={DISEASE_STATUS_LABELS[item.status]} color={DISEASE_STATUS_COLORS[item.status]} />
            </Stack>)}</Stack>
          </QueryBoundary>
        </SectionCard>
        <SummaryLifestyle consultation={consultation} />
        <SummaryLaboratories consultation={comparison ?? consultation} previous={comparison ? consultation : previous} />
        <SummaryMeasurements consultation={comparison ?? consultation} previous={comparison ? consultation : previous} />
    </Stack>
  )
}
