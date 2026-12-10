import { anthropometryValues, type Anthropometry, type AnthropometryParam } from '@/features/anthropometry'

const SEGMENTS = { right_arm: 'Brazo derecho', left_arm: 'Brazo izquierdo', right_leg: 'Pierna derecha', left_leg: 'Pierna izquierda', torso: 'Tronco' } as const
const PARAMS = { fatMassPct: ['Masa grasa', '%'], fatMassKg: ['Masa grasa', 'kg'], leanMassKg: ['Masa magra', 'kg'], predictedMuscleMassKg: ['Masa muscular prevista', 'kg'], skeletalMuscleMassKg: ['Masa muscular Esqueletica', 'kg'] } as const
function number(value: string | null | undefined) { return value == null || value === '' ? undefined : Number(value) }
export function measurementComparisonRows(current: Anthropometry | undefined, previous: Anthropometry | undefined, params: AnthropometryParam[]) {
  const now = anthropometryValues(current)
  const before = anthropometryValues(previous)
  const rows = params.map((param) => ({ label: param.label + (param.unit ? ` · ${param.unit}` : ''), unit: '', current: now[param.key], previous: before[param.key] }))
  for (const segment of Object.keys(SEGMENTS) as (keyof typeof SEGMENTS)[]) {
    const a = current?.segments.find((item) => item.segment === segment)
    const b = previous?.segments.find((item) => item.segment === segment)
    for (const key of Object.keys(PARAMS) as (keyof typeof PARAMS)[]) {
      rows.push({ label: `${SEGMENTS[segment]} · ${PARAMS[key][0]}`, unit: PARAMS[key][1], current: number(a?.[key]), previous: number(b?.[key]) })
    }
  }
  return rows
}
