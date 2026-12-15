import { DateInput } from './DateInput'
import type { SxProps, Theme } from '@mui/material'
type Props = { label: string; value: string; onChange: (value: string) => void; disabled?: boolean; error?: boolean; helperText?: string; sx?: SxProps<Theme> }
export function PartialDateField(props: Props) {
  return <DateInput {...props} allowPartial max={`${new Date().getFullYear()}-12-31`} helperText={props.helperText ?? 'Puede indicar solo año, mes y año, o fecha completa.'} />
}
