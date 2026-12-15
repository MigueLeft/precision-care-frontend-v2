import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import type { DatePrecision } from './types'
dayjs.extend(customParseFormat)
export function datePrecision(value: string): DatePrecision {
  return value.length === 4 ? 'year' : value.length === 7 ? 'month' : 'day'
}
export function parseInputDate(value: string, type: string) {
  const format = type === 'time' ? 'HH:mm' : type === 'datetime-local' ? 'YYYY-MM-DDTHH:mm' : value.length === 4 ? 'YYYY' : value.length === 7 ? 'YYYY-MM' : 'YYYY-MM-DD'
  const parsed = dayjs(value, format, true)
  return parsed.isValid() ? parsed : null
}
export function formatInputDate(value: string, type: string) {
  const parsed = parseInputDate(value, type)
  if (!parsed) return value
  const format = type === 'time' ? 'h:mm A' : type === 'datetime-local' ? 'DD/MM/YYYY · h:mm A' : value.length === 4 ? 'YYYY' : value.length === 7 ? 'MM/YYYY' : 'DD/MM/YYYY'
  return parsed.format(format)
}
export function dateFormat(precision: DatePrecision) {
  return precision === 'year' ? 'YYYY' : precision === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
}
