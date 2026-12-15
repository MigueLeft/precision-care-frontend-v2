import { DateInput } from '@/components/ui/DateInput'

import type { QuestionFieldProps } from '../../types'

export function DateField({ value, onChange }: QuestionFieldProps) {
  const current = value?.kind === 'date' ? value.value : ''
  return (
    <DateInput
      type="date"
      size="small"
      value={current}
      onChange={(e) => onChange({ kind: 'date', value: e })}
      slotProps={{
        inputLabel: { shrink: true },
        htmlInput: { max: new Date().toLocaleDateString('en-CA') },
      }}
      sx={{ maxWidth: 240 }}
    />
  )
}
