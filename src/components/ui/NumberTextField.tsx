import { useState } from 'react'
import { TextField, type TextFieldProps } from '@mui/material'

// Conserva el texto vacío al editar, aunque el formulario represente ese valor como cero.
export function NumberTextField({ value, onChange, ...props }: TextFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const displayed = draft !== null && Number(draft) === Number(value ?? '') ? draft : value ?? ''
  return <TextField {...props} type="number" value={displayed} onChange={(event) => {
    setDraft(event.target.value)
    onChange?.(event)
  }} />
}
