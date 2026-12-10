export { PatientsPage } from './components/PatientsPage'
export { MobilePatientsPage } from './components/mobile/MobilePatientsPage'
export { patientsListSearchSchema } from './schemas/patients-list-search.schema'
export type { PatientsListSearch } from './schemas/patients-list-search.schema'
export { patientsKeys } from './hooks/patients.keys'
export { patientsListOptions } from './hooks/patients.queries'
export { fetchPatients, fetchPatient } from './services/patients.service'
export { usePatients } from './hooks/usePatients'
export { usePatient } from './hooks/usePatient'
export { usePatientAllergies } from './hooks/usePatientAllergies'
export { usePatientLegacyHistory } from './hooks/usePatientLegacyHistory'
export { useUpdatePatientLegacyHistory } from './hooks/useUpdatePatientLegacyHistory'
export { PatientLegacyHistorySummary } from './components/PatientLegacyHistorySummary'
export {
  formatPatientName,
  formatPatientInitials,
  calculatePatientAge,
  formatBirthDate,
} from './utils/patient-format'
export {
  formatAllergyLabel,
  allergySeverityColor,
  isSevereAllergy,
} from './utils/allergy-format'
export type { Patient, Allergy, PatientLegacyHistory, LegacySymptom } from './types'

export { usePatientDemographics } from './hooks/usePatientDemographics'
export { PatientDemographicsDialog } from './components/PatientDemographicsDialog'
