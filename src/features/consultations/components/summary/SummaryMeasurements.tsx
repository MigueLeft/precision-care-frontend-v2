import { Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import { SectionCard } from '@/components/ui/SectionCard'
import { StatTile } from '@/components/ui/StatTile'
import { QueryBoundary } from '@/components/ui/QueryBoundary'
import { anthropometryValues, sortAnthropometries, useAnthropometriesByPatient } from '@/features/anthropometry'
import { formatNumber } from '@/utils/parse-numeric'
import type { Consultation } from '../../types'
import { SUMMARY_MEASUREMENT_PARAMS } from '../../utils/summary-measurement-params'
import { measurementComparisonRows } from '../../utils/summary-measurements'

type Props = { consultation: Consultation; previous?: Consultation; compact?: boolean }
export function SummaryMeasurements({ consultation, previous, compact }: Props) {
  const query = useAnthropometriesByPatient(consultation.patientId, consultation.id)
  const rows = sortAnthropometries(query.data ?? [])
  const current = rows.find((row) => row.consultationId === consultation.id)
  const prior = previous ? rows.find((row) => row.consultationId === previous.id) : undefined
  const values = anthropometryValues(current)
  const tiles = [
    { label: 'Peso', value: formatNumber(values.weightKg), unit: 'kg' },
    { label: 'IMC', value: formatNumber(values.bmi), unit: 'kg/m²' },
    { label: '% Grasa', value: formatNumber(values.fatMassPct), unit: '%' },
    { label: 'Circunferencia abdominal', value: formatNumber(values.abdominalCircCm), unit: 'cm' },
    { label: 'Frecuencia cardiaca', value: formatNumber(values.heartRate), unit: 'lpm' },
    { label: 'Presión arterial', value: values.systolicBp != null && values.diastolicBp != null ? `${values.systolicBp}/${values.diastolicBp}` : '—', unit: 'mmHg' },
  ]
  return <SectionCard title={compact ? 'Signos vitales y antropometría' : 'Antropometría · comparativo con la consulta anterior'}>
    <QueryBoundary isLoading={query.isLoading} isError={query.isError} error={query.error}>
      {compact ? <>
        {!current && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Sin mediciones en esta consulta.</Typography>}
        <Grid container spacing={2}>{tiles.map((tile) => <Grid key={tile.label} size={{ xs: 6, md: 4 }}><StatTile {...tile} /></Grid>)}</Grid>
      </> : <TableContainer>
        <Table size="small" sx={{ minWidth: 550 }}>
          <TableHead><TableRow>{['Parámetro', `Anterior (${prior?.assessmentDate ?? 'sin medición'})`, `Actual (${current?.assessmentDate ?? 'sin medición'})`, 'Cambio'].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead>
          <TableBody>{measurementComparisonRows(current, prior, SUMMARY_MEASUREMENT_PARAMS).map((row) => <TableRow key={`${row.label}-${row.unit}`}>
            <TableCell>{row.label} {row.unit && `(${row.unit})`}</TableCell>
            <TableCell>{formatNumber(row.previous)}</TableCell><TableCell>{formatNumber(row.current)}</TableCell>
            <TableCell>{row.current != null && row.previous != null ? formatNumber(row.current - row.previous) : '—'}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </TableContainer>}
    </QueryBoundary>
  </SectionCard>
}
