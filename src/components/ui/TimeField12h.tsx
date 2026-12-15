import { DateInput } from './DateInput'
type Props = { label: string; value: string; onChange: (value: string) => void; onBlur?: () => void; minuteStep?: number; disabled?: boolean; error?: boolean; helperText?: string }
export function TimeField12h({ minuteStep = 5, ...props }: Props) {
  return <DateInput {...props} type="time" minuteStep={minuteStep} />
}
