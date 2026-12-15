import { isAwaitingConsultation } from '../../utils/appointment-helpers'
import { useState } from 'react'
import { Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useCan, useMe } from '@/features/identity'
import type { Appointment } from '../../types'
import type { AppointmentNote } from '../../services/appointment-workflow.service'
import { useDeleteAppointmentNote } from '../../hooks/useAppointmentWorkflow'
import { AppointmentNoteDialog } from './AppointmentNoteDialog'
type Props = { appointment: Appointment; notes: AppointmentNote[] }
export function AppointmentNotesSection({ appointment, notes }: Props) {
  const { can } = useCan()
  const { data: me } = useMe()
  const [editor, setEditor] = useState<{ note?: AppointmentNote } | null>(null)
  const [removing, setRemoving] = useState<AppointmentNote | null>(null)
  const remove = useDeleteAppointmentNote(appointment.id, () => setRemoving(null))
  return <Stack spacing={1.5}>
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="h3">Notas antes de la consulta</Typography>
      {can('citas:update') && isAwaitingConsultation(appointment.status) && <Button size="small" onClick={() => setEditor({})}>Añadir nota</Button>}
    </Stack>
    <Typography variant="caption" color="text.secondary">Las notas privadas solo las ve su autor. Las compartidas también las ve el especialista asignado. Solo el autor puede editarlas o eliminarlas.</Typography>
    {!notes.length && <Typography color="text.secondary" variant="body2">No hay notas visibles para tu usuario.</Typography>}
    {notes.map((note) => <Paper key={note.id} variant="outlined" sx={{ p: 1.5 }}><Stack spacing={1}>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography variant="caption" sx={{ fontWeight: 600 }}>{note.authorName} · {new Date(note.createdAt).toLocaleString('es-VE')}</Typography>
        <Chip size="small" label={note.sharedWithSpecialist ? 'Visible al especialista' : 'Privada'} variant="outlined" />
      </Stack>
      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{note.content}</Typography>
      {note.updatedAt && note.updatedAt !== note.createdAt && <Typography variant="caption" color="text.secondary">Editada: {new Date(note.updatedAt).toLocaleString('es-VE')}</Typography>}
      {can('citas:update') && me?.id === note.createdBy && <Stack direction="row" spacing={1}>
        <Button size="small" onClick={() => setEditor({ note })}>Editar nota</Button>
        <Button size="small" color="error" onClick={() => setRemoving(note)}>Eliminar nota</Button>
      </Stack>}
    </Stack></Paper>)}
    {editor && <AppointmentNoteDialog key={editor.note?.id ?? 'new'} appointmentId={appointment.id} note={editor.note} onClose={() => setEditor(null)} />}
    <ConfirmDialog open={removing !== null} title="Eliminar nota" description="La nota dejará de mostrarse a tu usuario y, si estaba compartida, al especialista. Su registro se conserva para auditoría." confirmLabel="Eliminar nota" isConfirming={remove.isPending} onConfirm={() => removing && remove.mutate(removing.id)} onClose={() => { if (!remove.isPending) setRemoving(null) }} />
  </Stack>
}
