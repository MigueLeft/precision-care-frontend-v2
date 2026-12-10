import { useState } from 'react'
import { IconButton, Stack, Tooltip, Typography } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { useCan } from '@/features/identity'
import { PatientDemographicsDialog, usePatientDemographics, type Patient } from '@/features/patients'

export function EncounterDemographics({ patient, readOnly }: { patient: Patient; readOnly: boolean }) {
  const [editing, setEditing] = useState(false)
  const { labels } = usePatientDemographics(patient)
  const { can } = useCan()
  return <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', mt: 1 }}>
    {[["Sexo", labels.sex], ["Ocupación", labels.occupation], ["Nacionalidad", labels.nationality], ["País de residencia", labels.residence], ["Estado civil", labels.civilStatus]].map(([label, value]) => (
      <Typography key={label} variant="caption"><strong>{label}:</strong> {value}</Typography>
    ))}
    {!readOnly && can('pacientes:update') && <Tooltip title="Editar datos del paciente · IM1"><IconButton aria-label="Editar datos del paciente" size="small" sx={{ color: 'inherit', minWidth: 44, minHeight: 44 }} onClick={() => setEditing(true)}><EditOutlinedIcon fontSize="small" /></IconButton></Tooltip>}
    {editing && <PatientDemographicsDialog patient={patient} onClose={() => setEditing(false)} />}
  </Stack>
}
