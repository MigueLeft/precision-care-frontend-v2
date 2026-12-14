import type { MouseEvent } from 'react'
import { Alert, Stack, Typography } from '@mui/material'
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { AppButton } from '@/components/AppButton'
import { SectionDensityContext } from '@/components/ui/section-density'
import { LegacyConsultationNotes } from './LegacyConsultationNotes'
import { usePatientLegacyHistory } from '@/features/patients'
import { SectionContent } from './SectionContent'
import { useEncounterWorkspace } from './workspace-context'
import { isCaptureSection, sectionLabel } from './workspace-sections'
import type { Consultation } from '../../types'

type CenterPanelProps = {
  consultation: Consultation
  readOnly: boolean
}

// El botón de notas solo abre la información migrada del sistema anterior.
export function CenterPanel({ consultation, readOnly }: CenterPanelProps) {
  const { section, centerView, toggleNotes, cancelCapture } = useEncounterWorkspace()
  const legacy = usePatientLegacyHistory(consultation.patientId)
  const hasLegacy = (!!legacy.data && [legacy.data.currentIllness, legacy.data.evolution, legacy.data.diagnosticPlan, legacy.data.treatmentPlan, ...(legacy.data.problems?.actuales ?? []), ...(legacy.data.problems?.previos ?? [])].some((value) => value?.trim())) || !!legacy.data?.symptoms?.length
  const showingNotes = centerView === 'notes'

  function cancelOnBackground(event: MouseEvent<HTMLElement>) {
    if (readOnly || showingNotes || !isCaptureSection(section)) return
    const target = event.target
    // Los controles, tarjetas y portales conservan sus propias acciones.
    if (!(target instanceof Element) || !event.currentTarget.contains(target)) return
    if (target.closest('button, a, input, textarea, select, label, [role="button"], [role="dialog"], [data-capture-record]')) return
    if (window.getSelection()?.toString()) return
    cancelCapture()
  }

  return (
    <Stack onClick={cancelOnBackground} spacing={2} sx={{ flex: 1, minWidth: 0, width: '100%' }}>
      {legacy.isError && <Alert severity="warning" action={<AppButton onClick={() => void legacy.refetch()}>Reintentar</AppButton>}>No se pudo comprobar si existen notas del sistema anterior.</Alert>}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}>
        <Typography sx={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.05em', color: 'text.secondary' }}>
          {showingNotes ? 'NOTAS DEL SISTEMA ANTERIOR' : sectionLabel(section).toUpperCase()}
        </Typography>
        {(hasLegacy || showingNotes) && <AppButton
          size="small"
          variant={showingNotes ? 'text' : 'outlined'}
          startIcon={showingNotes ? <ArrowBackIcon sx={{ fontSize: 16 }} /> : <EditNoteOutlinedIcon sx={{ fontSize: 18 }} />}
          onClick={toggleNotes}
        >
          {showingNotes ? `Volver a ${sectionLabel(section)}` : 'Abrir notas del sistema anterior'}
        </AppButton>}
      </Stack>

      {/* Apartados compactos: la consulta tiene muchas secciones. */}
      <SectionDensityContext.Provider value="compact">
        {showingNotes ? (
          <LegacyConsultationNotes patientId={consultation.patientId} />
        ) : (
          <SectionContent key={section} section={section} consultation={consultation} readOnly={readOnly} />
        )}
      </SectionDensityContext.Provider>
    </Stack>
  )
}
