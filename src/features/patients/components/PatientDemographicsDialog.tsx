import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { AppButton } from '@/components/AppButton'
import { usePatientDemographics } from '../hooks/usePatientDemographics'
import { useUpdatePatient } from '../hooks/useUpdatePatient'
import { updatePatientSchema, type UpdatePatientDto } from '../schemas/patient.schema'
import type { Patient } from '../types'

type Props = { patient: Patient; onClose: () => void }
export function PatientDemographicsDialog({ patient, onClose }: Props) {
  const demographics = usePatientDemographics(patient)
  return <Dialog open onClose={onClose} fullWidth maxWidth="sm">
    <DialogTitle>Editar datos del paciente</DialogTitle>
    <QueryBoundary isLoading={demographics.isLoading} isError={demographics.isError} error={demographics.error}>
      <DemographicsForm patient={patient} demographics={demographics} onClose={onClose} />
    </QueryBoundary>
  </Dialog>
}
type FormProps = Props & { demographics: ReturnType<typeof usePatientDemographics> }
function DemographicsForm({ patient, demographics, onClose }: FormProps) {
  const mutation = useUpdatePatient(patient.id, { onSuccess: onClose })
  const { control, handleSubmit, reset } = useForm<UpdatePatientDto>({ resolver: zodResolver(updatePatientSchema), defaultValues: demographics.values })
  const selects = [
    { name: 'sex', label: 'Sexo', options: [{ id: 'female', name: 'Femenino' }, { id: 'male', name: 'Masculino' }] },
    { name: 'nationalityCountryId', label: 'Nacionalidad', options: (demographics.countries.data ?? []).map((country) => ({ id: country.id, name: country.nationalityName ?? country.name })) },
    { name: 'residenceCountryId', label: 'País de residencia', options: demographics.countries.data ?? [] },
    { name: 'civilStatusId', label: 'Estado civil', options: demographics.statuses.data ?? [] },
  ] as const
  return <>
    <DialogContent>
      <Stack spacing={2}>
        <Alert severity="info">Revisa los datos de la ficha y las respuestas del formulario IM1 antes de guardar.</Alert>
        {demographics.im1 && <Button onClick={() => reset({ ...demographics.values, ...Object.fromEntries(Object.entries(demographics.suggestions).filter(([, value]) => value !== undefined && value !== '')) })}>Usar respuestas del IM1</Button>}
        {selects.map(({ name, label, options }) => <Controller key={name} name={name} control={control} render={({ field, fieldState }) => (
          <TextField {...field} select label={label} value={field.value ?? ''} fullWidth disabled={mutation.isPending}
            onChange={(event) => field.onChange(name === 'sex' ? event.target.value : Number(event.target.value))} error={!!fieldState.error} helperText={fieldState.error?.message}>
            {options.map((option) => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}
          </TextField>
        )} />)}
        <Controller name="occupation" control={control} render={({ field, fieldState }) => <TextField {...field} value={field.value ?? ''} label="Ocupación" fullWidth disabled={mutation.isPending} error={!!fieldState.error} helperText={fieldState.error?.message} slotProps={{ htmlInput: { maxLength: 150 } }} />} />
      </Stack>
    </DialogContent>
    <DialogActions><Button onClick={onClose} disabled={mutation.isPending}>Cancelar</Button><AppButton variant="contained" loading={mutation.isPending} onClick={handleSubmit((values) => mutation.mutate(values))}>Guardar cambios</AppButton></DialogActions>
  </>
}
