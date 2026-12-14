// Apartados de la consulta en el índice lateral. Los "de captura" abren a la
// derecha el panel para buscar y registrar; el resto se muestra en el centro.
export type ClinicalSectionId =
  | 'reason'
  | 'currentIllness'
  | 'treatmentPlan'
  | 'antecedents'
  | 'symptoms'
  | 'treatment'
  | 'anthropometry'
  | 'physicalExam'
  | 'paraclinical'
  | 'diagnoses'
  | 'risk'
  | 'nutrition'
  | 'lifestyle'
  | 'problems'

// Vistas de apoyo (sin check de revisión) al final del índice.
export type ExtraSectionId = 'summary' | 'personal' | 'evolution' | 'intakes' | 'deliverables'

export type WorkspaceSectionId = ClinicalSectionId | ExtraSectionId

export const CLINICAL_SECTIONS: { id: ClinicalSectionId; label: string }[] = [
  { id: 'reason', label: 'Motivo de consulta' },
  { id: 'currentIllness', label: 'Enfermedad actual' },
  { id: 'antecedents', label: 'Antecedentes' },
  { id: 'symptoms', label: 'Síntomas' },
  { id: 'treatment', label: 'Tratamiento' },
  { id: 'anthropometry', label: 'Antropometría' },
  { id: 'physicalExam', label: 'Examen físico' },
  { id: 'paraclinical', label: 'Paraclínicos' },
  { id: 'diagnoses', label: 'Enfermedades' },
  { id: 'risk', label: 'Puntuaciones de riesgo' },
  { id: 'problems', label: 'Diagnósticos' },
  { id: 'treatmentPlan', label: 'Plan de tratamiento' },
  { id: 'nutrition', label: 'Nutrición · R24' },
  { id: 'lifestyle', label: 'Estilo de vida' },
]

export const EXTRA_SECTION_LABELS: Record<ExtraSectionId, string> = {
  summary: 'Resumen',
  personal: 'Datos de identificaciones',
  evolution: 'Nota evolutiva',
  intakes: 'Ingresables',
  deliverables: 'Entregables',
}

export type CaptureSectionId = Extract<ClinicalSectionId, 'antecedents' | 'symptoms' | 'treatment' | 'diagnoses'>

const CAPTURE_SECTIONS: WorkspaceSectionId[] = ['antecedents', 'symptoms', 'treatment', 'diagnoses']

export function isCaptureSection(id: WorkspaceSectionId): id is CaptureSectionId {
  return CAPTURE_SECTIONS.includes(id)
}

// El panel derecho aparece con un apartado de captura o un ingresable fijado.
export function hasRightPanel(section: WorkspaceSectionId, readOnly: boolean, pinnedIntakeId: number | null): boolean {
  return pinnedIntakeId !== null || (!readOnly && isCaptureSection(section))
}

export function sectionLabel(id: WorkspaceSectionId): string {
  return CLINICAL_SECTIONS.find((section) => section.id === id)?.label ?? EXTRA_SECTION_LABELS[id as ExtraSectionId]
}

export function sectionNumber(id: WorkspaceSectionId): number {
  return CLINICAL_SECTIONS.findIndex((section) => section.id === id) + 2
}
