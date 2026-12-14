import { Controller, useForm } from 'react-hook-form'
import { Dialog, DialogTitle, DialogContent, DialogActions, Stack, TextField } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { toast } from '@/utils/toast'
import { useUpdateConsultation } from '../hooks/useConsultationDetail'
import type { Consultation } from '../types'

type Props = { consultation: Consultation; onClose: () => void }
const fields = { consultationReason: 'Motivo de consulta', currentIllness: 'Enfermedad actual', evolution: 'Notas evolutivas (conservar médico y fecha)', diagnosticPlan: 'Plan diagnóstico', treatmentPlan: 'Plan de tratamiento', actuales: 'Diagnósticos actuales (uno por línea)', previos: 'Diagnósticos previos (uno por línea)' }
type Values = Record<keyof typeof fields, string>

export function ConsultationNotesEditor({ consultation, onClose }: Props) {
  const update = useUpdateConsultation(consultation.id)
  const { control, handleSubmit } = useForm<Values>({ defaultValues: {
    consultationReason: consultation.consultationReason ?? '', currentIllness: consultation.currentIllness ?? '',
    evolution: consultation.evolution ?? '', diagnosticPlan: consultation.diagnosticPlan ?? '', treatmentPlan: consultation.treatmentPlan ?? '',
    actuales: consultation.problems?.actuales.join('\n') ?? '', previos: consultation.problems?.previos.join('\n') ?? '',
  } })
  const submit = handleSubmit(async ({ actuales, previos, ...values }) => {
    const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean)
    try {
      await update.mutateAsync({ ...values, problems: { actuales: lines(actuales), previos: lines(previos) } })
      toast.success('Notas de la consulta actualizadas')
      onClose()
    } catch { /* El hook muestra el error; el formulario conserva los cambios. */ }
  })
  return <Dialog open onClose={update.isPending ? undefined : onClose} fullWidth maxWidth="md">
    <DialogTitle>Editar notas de la consulta</DialogTitle>
    <form onSubmit={submit}>
      <DialogContent><Stack spacing={2} sx={{ pt: 1 }}>
        {(Object.keys(fields) as (keyof Values)[]).map((name) => <Controller key={name} name={name} control={control}
          rules={name === 'actuales' || name === 'previos' ? { validate: (value) => value.split('\n').every((line) => line.trim().length <= 500) || 'Cada diagnóstico admite hasta 500 caracteres.' } : undefined}
          render={({ field, fieldState }) => <TextField {...field} label={fields[name]} multiline minRows={3} fullWidth disabled={update.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} />} />)}
      </Stack></DialogContent>
      <DialogActions><AppButton onClick={onClose} disabled={update.isPending}>Cancelar</AppButton><AppButton type="submit" disabled={update.isPending}>Guardar</AppButton></DialogActions>
    </form>
  </Dialog>
}
