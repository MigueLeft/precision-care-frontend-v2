import type { TextFieldProps } from '@mui/material'
export type DatePrecision = 'year' | 'month' | 'day'
export type DateInputProps = Omit<TextFieldProps, 'value' | 'onChange' | 'type' | 'defaultValue'> & {
  value?: string | null
  onChange: (value: string) => void
  type?: 'date' | 'time' | 'datetime-local'
  min?: string
  max?: string
  minuteStep?: number
  allowPartial?: boolean
}
