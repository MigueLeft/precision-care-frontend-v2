import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { SectionCard } from '@/components/ui/SectionCard'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { EmptyState } from '@/components/EmptyState'
import { useParaclinicalResultsByPatient, type ParaclinicalResultValue } from '@/features/paraclinical'
import type { Consultation } from '../../types'

type Props = { consultation: Consultation; previous?: Consultation }
type DatedValue = ParaclinicalResultValue & { date: string }
const display = (value?: DatedValue) => value ? `${value.numericValue ?? value.textValue ?? '—'} ${value.unit ?? ''} (${new Date(value.date).toLocaleDateString('es-VE', { timeZone: 'UTC' })})` : '—'
export function SummaryLaboratories({ consultation, previous }: Props) {
  const query = useParaclinicalResultsByPatient(consultation.patientId, consultation.id)
  const valuesAt = (date?: string) => {
    const map = new Map<number, DatedValue>()
    if (!date) return map
    for (const row of [...(query.data ?? [])].sort((a, b) => b.resultDate.localeCompare(a.resultDate) || b.id - a.id)) {
      if (row.resultDate.slice(0, 10) > date.slice(0, 10) || new Date(row.createdAt) > new Date(date)) continue
      for (const value of row.values) if (!map.has(value.paraclinicalCatalogId)) map.set(value.paraclinicalCatalogId, { ...value, date: row.resultDate })
    }
    return map
  }
  const current = valuesAt(consultation.endAt ?? new Date().toISOString())
  const prior = valuesAt(previous?.endAt ?? previous?.startAt)
  const ids = [...new Set([...current.keys(), ...prior.keys()])]
  return <SectionCard title="Últimos laboratorios · comparativo">
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Último resultado disponible hasta cada consulta. Se indica la fecha de la muestra; «—» significa que no hay un valor comparable.</Typography>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {!ids.length ? <EmptyState message="Sin resultados de laboratorio." /> : <TableContainer>
        <Table size="small" sx={{ minWidth: 550 }}>
          <TableHead><TableRow>{['Laboratorio', 'Consulta anterior', 'Consulta actual', 'Cambio'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
          <TableBody>{ids.map((id) => {
            const a = current.get(id), b = prior.get(id)
            const delta = a?.numericValue != null && b?.numericValue != null && a.unit === b.unit && a.id !== b.id ? Number(a.numericValue) - Number(b.numericValue) : null
            return <TableRow key={id}><TableCell>{a?.paraclinicalName ?? b?.paraclinicalName}</TableCell><TableCell>{display(b)}</TableCell><TableCell>{display(a)}</TableCell><TableCell>{delta == null ? '—' : delta.toLocaleString('es', { maximumFractionDigits: 2 })}</TableCell></TableRow>
          })}</TableBody>
        </Table>
      </TableContainer>}
    </QueryBoundary>
  </SectionCard>
}
