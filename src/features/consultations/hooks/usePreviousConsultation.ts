import { useCompletedConsultations } from './useConsultationsByPatient'
import type { Consultation } from '../types'

// El historial determina si hay seguimiento, incluso en consultas importadas
// o guardadas con una marca de primera visita que ya no corresponde.
export function usePreviousConsultation(consultation: Consultation) {
  const query = useCompletedConsultations(consultation.patientId)
  const startedAt = new Date(consultation.startAt).getTime()
  const previous = query.data
    ?.filter((item) => item.id !== consultation.id && new Date(item.startAt).getTime() < startedAt)
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime())[0]
  return { ...query, previous }
}
