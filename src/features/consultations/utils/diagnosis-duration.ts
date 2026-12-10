export type DiagnosisDuration = { years: number; months: number; days: number; hours: number }
export const EMPTY_DURATION: DiagnosisDuration = { years: 0, months: 0, days: 0, hours: 0 }
function subtractMonths(date: Date, months: number) {
  const result = new Date(date)
  const day = result.getUTCDate()
  result.setUTCDate(1)
  result.setUTCMonth(result.getUTCMonth() - months)
  const last = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()
  result.setUTCDate(Math.min(day, last))
  return result
}
export function diagnosisDate(duration: DiagnosisDuration, reference: string) {
  const date = subtractMonths(new Date(reference), duration.years * 12 + duration.months)
  date.setUTCDate(date.getUTCDate() - duration.days)
  date.setUTCHours(date.getUTCHours() - duration.hours)
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z')
}
export function diagnosisDuration(value: string | null, reference: string): DiagnosisDuration {
  if (!value || !/^\d{4}(-\d{2})?(-\d{2})?(T.*)?$/.test(value)) return { ...EMPTY_DURATION }
  const start = new Date(value.length === 4 ? `${value}-01-01` : value.length === 7 ? `${value}-01` : value)
  const end = new Date(reference)
  if (!Number.isFinite(start.getTime()) || start > end) return { ...EMPTY_DURATION }
  let months = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth()
  if (subtractMonths(end, months) < start) months--
  const hours = Math.floor((subtractMonths(end, months).getTime() - start.getTime()) / 3600000)
  return { years: Math.floor(months / 12), months: months % 12, days: Math.floor(hours / 24), hours: hours % 24 }
}
export function formatDiagnosisDuration(value: string, reference: string) {
  if (!/^\d{4}(-\d{2})?(-\d{2})?(T.*)?$/.test(value)) return value
  const duration = diagnosisDuration(value, reference)
  return `${duration.years} años, ${duration.months} meses, ${duration.days} días, ${duration.hours} horas`
}
