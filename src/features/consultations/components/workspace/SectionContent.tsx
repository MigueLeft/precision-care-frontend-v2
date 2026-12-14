import { AnthropometrySection } from '@/features/anthropometry'
import { RiskSection } from '@/features/risk'
import { LifeEssential8Section } from '../encounter/LifeEssential8Section'
import { ParaclinicalSection } from '../encounter/ParaclinicalSection'
import { PhysicalExamSection } from '../encounter/PhysicalExamSection'
import { NutritionRecallsPanel } from '@/features/nutrition-recall'
import { ConsultationSummary } from '../summary/ConsultationSummary'
import { PersonalDataSection } from '../encounter/PersonalDataSection'
import { Stack } from '@mui/material'
import { ConsultationTextSection } from './ConsultationTextSection'
import { EvolutionNoteSection } from './EvolutionNoteSection'
import { ProblemsSection } from '../encounter/ProblemsSection'
import { AntecedentsBoard } from './antecedents/AntecedentsBoard'
import { DeliverablesView } from './DeliverablesView'
import { DiseasesBoard } from './diseases/DiseasesBoard'
import { IntakesView } from './IntakesView'
import { SymptomsBoard } from './symptoms/SymptomsBoard'
import { TreatmentBoard } from './treatment/TreatmentBoard'
import { sectionNumber, type WorkspaceSectionId } from './workspace-sections'
import type { Consultation } from '../../types'

type SectionContentProps = {
  section: WorkspaceSectionId
  consultation: Consultation
  readOnly: boolean
}

// Contenido del panel central para el apartado elegido en el índice.
export function SectionContent({ section, consultation, readOnly }: SectionContentProps) {
  const { id: consultationId, patientId, startAt: consultationDate } = consultation
  const index = sectionNumber(section)

  switch (section) {
    case 'reason':
    case 'currentIllness':
    case 'treatmentPlan':
      return <ConsultationTextSection field={section} consultation={consultation} readOnly={readOnly} />
    case 'evolution':
      return <EvolutionNoteSection consultation={consultation} readOnly={readOnly} />
    case 'personal':
      return <PersonalDataSection patientId={patientId} readOnly={readOnly} />
    case 'summary':
      return <ConsultationSummary consultation={consultation} />
    case 'antecedents':
      return <AntecedentsBoard patientId={patientId} consultationId={consultationId} readOnly={readOnly} />
    case 'symptoms':
      return <SymptomsBoard consultationId={consultationId} readOnly={readOnly} />
    case 'diagnoses':
      return <DiseasesBoard consultationId={consultationId} readOnly={readOnly} />
    case 'treatment':
      return <TreatmentBoard consultationId={consultationId} readOnly={readOnly} />
    case 'anthropometry':
      return (
        <AnthropometrySection
          index={index}
          consultationId={consultationId}
          patientId={patientId}
          consultationDate={consultationDate}
          readOnly={readOnly}
        />
      )
    case 'physicalExam':
      return <PhysicalExamSection index={index} consultation={consultation} readOnly={readOnly} />
    case 'paraclinical':
      return <ParaclinicalSection index={index} patientId={patientId} readOnly={readOnly} />
    case 'risk':
      return <RiskSection index={index} patientId={patientId} consultationId={consultationId} readOnly={readOnly} />
    case 'nutrition':
      return <NutritionRecallsPanel patientId={patientId} />
    case 'lifestyle':
      return <LifeEssential8Section index={index} consultationId={consultationId} patientId={patientId} readOnly={readOnly} />
    case 'problems':
      return <Stack spacing={2}><ProblemsSection index={index} consultation={consultation} readOnly={readOnly} /><ConsultationTextSection field="diagnosticPlan" consultation={consultation} readOnly={readOnly} /></Stack>
    case 'intakes':
      return <IntakesView consultation={consultation} />
    case 'deliverables':
      return <DeliverablesView consultationId={consultationId} patientId={patientId} readOnly={readOnly} />
  }
}
