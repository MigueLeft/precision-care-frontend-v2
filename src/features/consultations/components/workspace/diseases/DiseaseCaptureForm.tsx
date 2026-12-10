import { Checkbox, FormControlLabel, MenuItem, Stack, TextField } from '@mui/material'
import { toast } from '@/utils/toast'
import { CatalogPicker, type CatalogPick } from '@/components/ui/CatalogPicker'
import { useForm } from 'react-hook-form'
import { useConsultation } from '../../../hooks/useConsultationDetail'
import { diagnosisDate, diagnosisDuration, type DiagnosisDuration } from '../../../utils/diagnosis-duration'
import { DiagnosisDurationFields } from './DiagnosisDurationFields'
import { useDiseases } from '@/features/catalogs'
import { useAntecedentDiseaseOptions } from '@/features/antecedents'
import { isLettersOnly } from '@/utils/text-validation'
import { useCaptureDraftState } from '@/hooks/useCaptureDraftState'
import { useAddConsultationDisease, useUpdateConsultationDisease } from '../../../hooks/useConsultationDiseases'
import { DISEASE_STATUS_LABELS, diseaseStatusOptions } from '../../../utils/consultation-format'
import { CaptureActions, CaptureHeader } from '../capture/CaptureLayout'
import { useCaptureCancel } from '../capture/useCaptureCancel'
import { useEncounterWorkspace } from '../workspace-context'
import type { ConsultationDisease, DiseaseStatus } from '../../../types'

type DiseaseFormValues = {
  pick: CatalogPick | null
  // Solo para un diagnóstico escrito a mano (el del catálogo ya lo indica).
  manualChronic: boolean
  status: DiseaseStatus
  dxDate: string
  duration?: DiagnosisDuration
  notes: string
}

const EMPTY: DiseaseFormValues = { pick: null, manualChronic: false, status: 'active', dxDate: '', notes: '' }

type DiseaseCaptureFormProps = {
  consultationId: number
  current: ConsultationDisease[]
  // Diagnóstico en edición; null = registro nuevo.
  disease: ConsultationDisease | null
}

// Captura de un diagnóstico: buscador, estado (según sea crónico o agudo),
// antigüedad del diagnóstico y notas.
export function DiseaseCaptureForm({ consultationId, current, disease }: DiseaseCaptureFormProps) {
  const { clearEdit } = useEncounterWorkspace()
  const { data: catalog = [] } = useDiseases()
  const diseaseOptions = useAntecedentDiseaseOptions()
  const addMutation = useAddConsultationDisease(consultationId)
  const updateMutation = useUpdateConsultationDisease(consultationId)
  const [values, setValues, clearDraft] = useCaptureDraftState<DiseaseFormValues>(
    `workspace.disease.${disease?.id ?? 'new'}`,
    () =>
      disease
        ? { pick: { name: disease.name ?? '', catalogId: disease.diseaseCatalogId }, manualChronic: false, status: disease.status, dxDate: disease.dxDate ?? '', notes: disease.notes ?? '' }
        : EMPTY,
  )
  const { data: consultation } = useConsultation(consultationId)
  const reference = consultation?.startAt ?? disease?.createdAt ?? new Date().toISOString()
  const { control, handleSubmit, reset: resetDuration } = useForm<DiagnosisDuration>({ defaultValues: values.duration ?? diagnosisDuration(values.dxDate, reference) })
  const set = (patch: Partial<DiseaseFormValues>) => setValues((prev) => ({ ...prev, ...patch }))
  const cancel = disease ? () => { clearDraft(); clearEdit() } : () => { setValues(EMPTY); resetDuration(diagnosisDuration(null, reference)) }
  useCaptureCancel(cancel, addMutation.isPending || updateMutation.isPending)

  const used = new Set(current.map((item) => item.diseaseCatalogId))
  const selected = catalog.find((item) => item.id === values.pick?.catalogId)
  const isChronic = disease ? !!disease.isChronic : selected ? selected.isChronic : values.manualChronic
  const options = diseaseStatusOptions(isChronic)
  const statusOptions = options.includes(values.status) ? options : disease ? [values.status, ...options] : options
  const status = statusOptions.includes(values.status) ? values.status : statusOptions[0]

  function submit(duration: DiagnosisDuration) {
    const dxDate = disease && !values.duration && disease.dxDate ? disease.dxDate : diagnosisDate(duration, reference)
    const notes = values.notes.trim()
    if (disease) {
      updateMutation.mutate(
        { diseaseId: disease.id, input: { status, dxDate, notes } },
        { onSuccess: () => { clearDraft(); clearEdit() } },
      )
      return
    }
    const name = values.pick?.name.trim()
    if (!name) return toast.error('Busca y selecciona el diagnóstico.')
    const catalogId = values.pick?.catalogId
    if (!catalogId && !isLettersOnly(name)) {
      return toast.error('La enfermedad solo puede contener letras, sin números ni caracteres especiales.')
    }
    if (catalogId && used.has(catalogId)) return toast.error('Ese diagnóstico ya está registrado: edítalo desde la lista.')
    addMutation.mutate(
      {
        diseaseCatalogId: catalogId,
        name: catalogId ? undefined : name,
        isChronic: catalogId ? undefined : values.manualChronic,
        status,
        dxDate,
        notes: notes || undefined,
      },
      { onSuccess: () => { setValues(EMPTY); resetDuration(diagnosisDuration(null, reference)) } },
    )
  }

  return (
    <Stack spacing={2}>
      {!disease && (
        <CatalogPicker
          options={diseaseOptions.filter((option) => !used.has(option.id))}
          value={values.pick}
          onChange={(pick) => set({ pick })}
          placeholder="Buscar diagnóstico…"
        />
      )}

      {values.pick && (
        <>
          <CaptureHeader name={values.pick.name} code={disease?.code ?? selected?.code} />
          {!disease && !values.pick.catalogId && (
            <FormControlLabel
              control={<Checkbox size="small" checked={values.manualChronic} onChange={(event) => set({ manualChronic: event.target.checked })} />}
              label="Enfermedad crónica"
            />
          )}
          <TextField select size="small" label="Estado" value={status} onChange={(event) => set({ status: event.target.value as DiseaseStatus })}>
            {statusOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {DISEASE_STATUS_LABELS[option]}
              </MenuItem>
            ))}
          </TextField>
          <DiagnosisDurationFields control={control} onChange={(key, value) => set({ duration: { ...(values.duration ?? diagnosisDuration(values.dxDate, reference)), [key]: value } })} />
          <TextField
            size="small"
            label="Notas del diagnóstico"
            multiline
            minRows={3}
            value={values.notes}
            onChange={(event) => set({ notes: event.target.value })}
          />
          <CaptureActions
            editing={!!disease}
            loading={addMutation.isPending || updateMutation.isPending}
            onSubmit={handleSubmit(submit)}
            onCancel={cancel}
          />
        </>
      )}
    </Stack>
  )
}
