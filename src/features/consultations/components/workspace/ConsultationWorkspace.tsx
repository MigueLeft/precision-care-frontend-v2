import { Alert, Button, CircularProgress, Stack } from '@mui/material'
import { usePreviousConsultation } from '../../hooks/usePreviousConsultation'
import { CenterPanel } from './CenterPanel'
import { RightPanel } from './RightPanel'
import { SectionNav } from './SectionNav'
import { WorkspaceColumn } from './WorkspaceColumn'
import { EncounterWorkspaceContext, useEncounterWorkspaceState } from './workspace-context'
import { hasRightPanel } from './workspace-sections'
import type { Consultation } from '../../types'

type ConsultationWorkspaceProps = {
  consultation: Consultation
  readOnly: boolean
}

// Consulta en tres columnas: índice de apartados (izquierda), panel central y
// panel de captura / ingresable fijado (derecha).
export function ConsultationWorkspace({ consultation, readOnly }: ConsultationWorkspaceProps) {
  const history = usePreviousConsultation(consultation)
  if (history.isLoading) return <Stack sx={{ p: 3 }} role="status" aria-label="Cargando historial de consultas"><CircularProgress size={24} /></Stack>
  return <>
    {history.isError && <Alert severity="warning" sx={{ mx: 3, mt: 3 }} action={<Button onClick={() => void history.refetch()}>Reintentar</Button>}>No se pudo comprobar la consulta anterior. Los demás apartados siguen disponibles.</Alert>}
    <LoadedConsultationWorkspace key={consultation.id} consultation={consultation} readOnly={readOnly} hasPreviousConsultation={!!history.previous} />
  </>
}

type LoadedWorkspaceProps = ConsultationWorkspaceProps & { hasPreviousConsultation: boolean }

function LoadedConsultationWorkspace({ consultation, readOnly, hasPreviousConsultation }: LoadedWorkspaceProps) {
  const workspace = useEncounterWorkspaceState((hasPreviousConsultation || consultation.visitType === 'subsequent') ? 'summary' : 'personal')
  const showRight = hasRightPanel(workspace.section, readOnly, workspace.pinnedIntakeId)

  return (
    <EncounterWorkspaceContext.Provider value={workspace}>
      <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} sx={{ p: { xs: 2, sm: 3 }, alignItems: 'flex-start' }}>
        <WorkspaceColumn sx={{ width: { lg: 210 } }}>
          <SectionNav consultation={consultation} hasPreviousConsultation={hasPreviousConsultation} />
        </WorkspaceColumn>

        <WorkspaceColumn sx={{ flex: 1, flexShrink: 1 }}>
          <CenterPanel consultation={consultation} readOnly={readOnly} />
        </WorkspaceColumn>

        {showRight && (
          <WorkspaceColumn
            sx={{
              width: { lg: 360 },
              borderLeft: { lg: '1px solid' },
              borderColor: { lg: 'divider' },
              pl: { lg: 3 },
            }}
          >
            <RightPanel consultation={consultation} readOnly={readOnly} />
          </WorkspaceColumn>
        )}
      </Stack>
    </EncounterWorkspaceContext.Provider>
  )
}
