export { consultationsKeys } from './hooks/consultations.keys'
export { ConsultationNotesEditor } from './components/ConsultationNotesEditor'
export {
  fetchConsultationsByPatient,
  fetchConsultation,
  fetchConsultationByAppointment,
  fetchConsultationDiagnoses,
  fetchConsultationSymptoms,
  fetchConsultationSymptomHistory,
} from './services/consultations.service'
export { useCompletedConsultations, useConsultationsByPatient } from './hooks/useConsultationsByPatient'
export { usePatientSymptoms } from './hooks/usePatientSymptoms'
export {
  useConsultation,
  useConsultationByAppointment,
  useConsultationDiagnoses,
  useConsultationSymptoms,
  useConsultationSymptomHistory,
  useUpdateConsultation,
  useAddConsultationSymptom,
  useCaptureConsultationSymptom,
  useRemoveConsultationSymptom,
} from './hooks/useConsultationDetail'
export { ConsultationsPanel } from './components/ConsultationsPanel'
export { PatientSymptomsPanel } from './components/PatientSymptomsPanel'
export { EvolutionPanel } from './components/evolution/EvolutionPanel'
export { ConsultationEncounterPage } from './components/encounter/ConsultationEncounterPage'
export { ParaclinicalSection } from './components/encounter/ParaclinicalSection'
export { PreloadClinicalNotes } from './components/preload/PreloadClinicalNotes'
export {
  CONSULTATION_STATUS_LABELS,
  DIAGNOSIS_TYPE_LABELS,
  DISEASE_STATUS_LABELS,
  DISEASE_STATUS_COLORS,
  ACTIVE_DISEASE_STATUSES,
  diseaseStatusOptions,
  SYMPTOM_STATUS_LABELS,
  SYMPTOM_STATUS_COLORS,
  SYMPTOM_STATUSES,
} from './utils/consultation-format'
export type {
  Consultation,
  ConsultationProblems,
  ClinicalNotesDraft,
  ConsultationStatus,
  ConsultationDiagnosis,
  ConsultationSymptom,
  AddSymptomInput,
  CaptureSymptomInput,
  SymptomStatus,
  SymptomHistoryItem,
  PatientSymptom,
  DiagnosisType,
  DiseaseStatus,
} from './types'

export { ClinicalConsultationSummary } from './components/summary/ConsultationSummary'
