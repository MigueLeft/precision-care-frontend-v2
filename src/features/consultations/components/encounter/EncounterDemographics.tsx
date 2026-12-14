import { useState } from 'react'
import { Grid, IconButton, Tooltip, Typography } from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { SectionCard } from '@/components/ui/SectionCard'
import { useCan } from '@/features/identity'
import { PatientDemographicsDialog, usePatientDemographics, type Patient } from '@/features/patients'

export function EncounterDemographics({ patient, readOnly }: { patient: Patient; readOnly: boolean }) {
  const [editing, setEditing] = useState(false)
  const demographics = usePatientDemographics(patient)
  const { labels } = demographics
  const { can } = useCan()
  const fields = [['Sexo', labels.sex], ['Ocupación', labels.occupation], ['Nacionalidad', labels.nationality], ['País de residencia', labels.residence], ['Estado civil', labels.civilStatus]]
  return <SectionCard title="Datos de identificaciones" action={
    !readOnly && can('pacientes:update') && !demographics.isError && !demographics.isLoading && (
      <Tooltip title="Editar datos del paciente · IM1">
        <IconButton aria-label="Editar datos del paciente" color="primary" sx={{ minWidth: 44, minHeight: 44 }} onClick={() => setEditing(true)}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    )
  }>
    <QueryBoundary isLoading={demographics.isLoading} isError={demographics.isError} error={demographics.error}>
      <Grid container component="dl" spacing={3} sx={{ m: 0 }}>
        {fields.map(([label, value]) => <Grid key={label} size={{ xs: 12, sm: 6 }}>
          <Typography component="dt" variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{label}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
        </Grid>)}
      </Grid>
    </QueryBoundary>
    {editing && <PatientDemographicsDialog patient={patient} onClose={() => setEditing(false)} />}
  </SectionCard>
}
