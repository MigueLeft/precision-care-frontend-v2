import type { AppointmentWorkspace } from '../hooks/useAppointmentWorkspace'
import { appointmentFormDefaultValues } from '../schemas/appointment-form.schema'
import { mapAppointmentToForm } from '../utils/appointment-mappers'
import { AppointmentFormModal } from './AppointmentFormModal'
import { AppointmentDetailDrawer } from './AppointmentDetailDrawer'
import { CancelAppointmentDialog } from './CancelAppointmentDialog'
export function AppointmentWorkspaceDialogs({ workspace: w }: { workspace: AppointmentWorkspace }) {
  return <>
    <AppointmentFormModal open={w.draft !== null || w.editingId !== null} mode={w.editingId ? 'edit' : 'create'}
      initialValues={w.editing ? mapAppointmentToForm(w.editing) : w.draft ?? appointmentFormDefaultValues}
      isSubmitting={w.isSubmitting} onSubmit={w.submit} onClose={() => { w.setDraft(null); w.setEditingId(null) }} />
    <AppointmentDetailDrawer appointmentId={w.viewingId} onClose={() => w.setViewingId(null)} onEdit={(id) => { w.setViewingId(null); w.setEditingId(id) }} onCancel={w.setCancelingId} />
    <CancelAppointmentDialog id={w.cancelingId} onClose={() => w.setCancelingId(null)} />
  </>
}
