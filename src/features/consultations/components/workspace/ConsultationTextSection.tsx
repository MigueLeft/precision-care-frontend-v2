import { SectionCard } from '@/components/ui/SectionCard'
import { useUpdateConsultation } from '../../hooks/useConsultationDetail'
import { ConsultationReasonField } from '../encounter/ConsultationReasonField'
import { AutosaveTextField } from '../encounter/AutosaveTextField'
import type { Consultation } from '../../types'

type Props = {
  consultation: Consultation
  readOnly: boolean
  field: 'reason' | 'currentIllness' | 'diagnosticPlan' | 'treatmentPlan'
}
const titles = { reason: 'Motivo de consulta', currentIllness: 'Enfermedad actual', diagnosticPlan: 'Plan diagnóstico', treatmentPlan: 'Plan de tratamiento' }

export function ConsultationTextSection({ consultation, readOnly, field }: Props) {
  const update = useUpdateConsultation(consultation.id)
  return <SectionCard title={titles[field]}>
    {field === 'reason' ? <ConsultationReasonField consultation={consultation} readOnly={readOnly} /> :
      <AutosaveTextField key={field} value={consultation[field] ?? ''} draftKey={field}
        onSave={(value) => update.mutate({ [field]: value })} disabled={readOnly} minRows={6} />}
  </SectionCard>
}
