import { useForm, Controller } from 'react-hook-form'
import { useState } from 'react'
import { Alert, Collapse, Stack, TextField, Typography } from '@mui/material'
import { SectionCard } from '@/components/ui/SectionCard'
import { AppButton } from '@/components/AppButton'
import { useMe } from '@/features/identity'
import { toast } from '@/utils/toast'
import { useUpdateConsultation } from '../../hooks/useConsultationDetail'
import { useCompletedConsultations } from '../../hooks/useConsultationsByPatient'
import { useConsultationDraftState } from '@/hooks/useConsultationDraftState'
import type { Consultation } from '../../types'
import { EvolutionChanges } from '../evolution/EvolutionChanges'

type Props = { consultation: Consultation; readOnly: boolean }

// Cada envío agrega una entrada completa; no sustituye las notas anteriores.
export function EvolutionNoteSection({ consultation, readOnly }: Props) {
  const { data: me } = useMe()
  const [showChanges, setShowChanges] = useState(false)
  const update = useUpdateConsultation(consultation.id)
  const history = useCompletedConsultations(consultation.patientId)
  const [draft, setDraft] = useConsultationDraftState('evolution.newEntry', '')
  const { control, handleSubmit, setValue, formState: { isSubmitting } } = useForm({ defaultValues: { note: draft } })
  const previous = (history.data ?? []).filter((item) => item.id !== consultation.id && item.startAt < consultation.startAt && item.evolution?.trim())
    .sort((a, b) => a.startAt.localeCompare(b.startAt))
  const submit = handleSubmit(async ({ note }) => {
    if (!note.trim() || !me) return
    const header = `${me.name} ${me.lastName} · ${new Date().toLocaleString('es-VE')}`
    const evolution = [consultation.evolution?.trim(), `${header}\n${note.trim()}`].filter(Boolean).join('\n\n')
    try {
      await update.mutateAsync({ evolution })
      setValue('note', '')
      setDraft('')
      toast.success('Nota evolutiva agregada')
    } catch { /* El hook informa el error y conserva el texto para reintentar. */ }
  })
  return <SectionCard title="Nota evolutiva">
    <Stack spacing={2}>
      <AppButton size="small" onClick={() => setShowChanges((value) => !value)}>{showChanges ? 'Ocultar cambios' : 'Ver cambios'}</AppButton>
      <Collapse in={showChanges} unmountOnExit><EvolutionChanges consultationId={consultation.id} physicalExam={consultation.physicalExam} /></Collapse>
      {history.isError && <Alert severity="warning" action={<AppButton onClick={() => void history.refetch()}>Reintentar</AppButton>}>No se pudieron cargar las notas anteriores.</Alert>}
      {previous.map((item) => <Typography key={item.id} sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{`${item.specialistName ?? 'Médico'} · ${new Date(item.startAt).toLocaleDateString('es-VE')}\n${item.evolution}\n`}</Typography>)}
      {consultation.evolution ? <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{consultation.evolution}</Typography> : <Alert severity="info">Sin notas evolutivas registradas.</Alert>}
      {!readOnly && <Stack component="form" onSubmit={submit} spacing={2}>
        <Controller name="note" control={control} rules={{ validate: (value) => !!value.trim() || 'Escribe una nota.' }} render={({ field, fieldState }) =>
          <TextField {...field} onChange={(event) => { field.onChange(event); setDraft(event.target.value) }} label="Agregar nota evolutiva" multiline minRows={5} fullWidth disabled={isSubmitting}
            error={!!fieldState.error} helperText={fieldState.error?.message ?? 'Se guardará con tu nombre y la fecha, debajo de las notas anteriores.'} />} />
        <AppButton type="submit" disabled={!me || isSubmitting || update.isPending}>Agregar nota</AppButton>
      </Stack>}
    </Stack>
  </SectionCard>
}
