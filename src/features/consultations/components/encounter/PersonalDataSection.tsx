import { Alert } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { usePatient } from '@/features/patients'
import { EncounterDemographics } from './EncounterDemographics'

type Props = { patientId: number; readOnly: boolean }

export function PersonalDataSection({ patientId, readOnly }: Props) {
  const patient = usePatient(patientId)
  return (
    <QueryBoundary isLoading={patient.isLoading} isError={patient.isError} error={patient.error}>
      {patient.data ? (
        <EncounterDemographics patient={patient.data} readOnly={readOnly} />
      ) : (
        <Alert severity="info">No se encontraron los datos del paciente.</Alert>
      )}
    </QueryBoundary>
  )
}
