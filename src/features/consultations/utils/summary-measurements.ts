import { anthropometryValues, type Anthropometry, type AnthropometryParam } from '@/features/anthropometry'

export function measurementComparisonRows(current: Anthropometry | undefined, previous: Anthropometry | undefined, params: AnthropometryParam[]) {
  const now = anthropometryValues(current)
  const before = anthropometryValues(previous)
  return params.map((param) => ({ label: param.label + (param.unit ? ` · ${param.unit}` : ''), unit: '', current: now[param.key], previous: before[param.key] }))
}
