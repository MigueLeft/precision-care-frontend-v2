import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions, Button, Stack, Typography, useMediaQuery, useTheme } from '@mui/material'
import { AppButton } from '@/components/AppButton'
import { AppointmentFormFields } from './AppointmentFormFields'
import { AppointmentCreationNote } from './AppointmentCreationNote'
import { useSpecialistsLookup } from '@/features/identity'
import { PricingFields } from '@/components/ui/PricingFields'
import { specialistAppointmentPrice } from '../utils/specialist-pricing'
import {
  getAppointmentFormSchema,
  appointmentFormDefaultValues,
  type AppointmentFormValues,
} from '../schemas/appointment-form.schema'

type AppointmentFormModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: AppointmentFormValues
  lockPatient?: boolean
  priceLocked?: boolean
  isSubmitting: boolean
  onSubmit: (values: AppointmentFormValues) => void
  onClose: () => void
}

export function AppointmentFormModal(props: AppointmentFormModalProps) {
  const lookup = useSpecialistsLookup()
  if (!props.open) return null
  if (lookup.isLoading) return <Dialog open fullWidth maxWidth="sm"><DialogTitle>Cargando formulario de cita</DialogTitle><DialogContent><CircularProgress size={24} /></DialogContent></Dialog>
  if (lookup.isError) return <Dialog open onClose={props.onClose} fullWidth maxWidth="sm"><DialogTitle>No se pudo abrir el formulario</DialogTitle><DialogContent><Alert severity="error">No se pudieron cargar los especialistas.</Alert></DialogContent><DialogActions><Button onClick={props.onClose}>Cerrar</Button><Button onClick={() => void lookup.refetch()}>Reintentar</Button></DialogActions></Dialog>
  const values = props.initialValues ?? appointmentFormDefaultValues
  const initialValues = props.mode === 'create'
    ? { ...values, basePrice: specialistAppointmentPrice(lookup.data ?? [], values.specialistId) }
    : values
  return <AppointmentFormDialog {...props} initialValues={initialValues} />
}

function AppointmentFormDialog({
  mode,
  initialValues,
  lockPatient,
  isSubmitting,
  onSubmit,
  onClose,
}: AppointmentFormModalProps) {
  const priceLocked = mode === 'edit'
  const specialists = useSpecialistsLookup()
  const values = initialValues ?? appointmentFormDefaultValues
  // En el teléfono (app de citas) el formulario ocupa toda la pantalla.
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'))
  const { control, handleSubmit, setValue } = useForm<AppointmentFormValues>({
    resolver: zodResolver(getAppointmentFormSchema(mode)),
    defaultValues: values,
  })
  const specialistId = useWatch({ control, name: 'specialistId' })
  const hasSpecialist = mode === 'edit' ? specialistId > 0 : !!specialists.data?.some((item) => item.id === specialistId && item.active)

  return (
    <Dialog open onClose={isSubmitting ? undefined : onClose} maxWidth="sm" fullWidth fullScreen={fullScreen}>
      <DialogTitle>{mode === 'create' ? 'Nueva cita' : 'Editar cita'}</DialogTitle>
      <DialogContent>
        {mode === 'edit' && <Alert severity="info" sx={{ mb: 2 }}>Para cambiar la fecha, hora o duración, usa Reprogramar cita desde el detalle e indica el motivo.</Alert>}
        <AppointmentFormFields control={control} setValue={setValue} lockPatient={lockPatient} priceLocked={priceLocked} original={mode === 'edit' ? values : undefined} />
        {mode === 'create' && <AppointmentCreationNote control={control} disabled={isSubmitting} />}
        <Stack spacing={1} sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary">Precio de la cita en USD{priceLocked ? ' · Precio y descuento guardados: importe protegido' : ''}</Typography>
          <PricingFields control={control} disabled={priceLocked || !hasSpecialist} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancelar
        </Button>
        <AppButton variant="contained" loading={isSubmitting} disabled={!hasSpecialist} onClick={handleSubmit(onSubmit)}>
          {mode === 'create' ? 'Crear cita' : 'Guardar cambios'}
        </AppButton>
      </DialogActions>
    </Dialog>
  )
}
