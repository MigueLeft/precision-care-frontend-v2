import { Stack } from '@mui/material'
import type { ReactNode } from 'react'
export function InlineFilters({ children }: { children: ReactNode }) {
  return <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'flex-start',
    '& > .MuiFormControl-root, & > .MuiAutocomplete-root': { flex: '1 1 140px', width: 'auto', minWidth: 120, maxWidth: { xs: '100%', md: 240 } },
    '& > .MuiAutocomplete-root': { flexBasis: 240, minWidth: { xs: 0, sm: 240 }, maxWidth: { xs: '100%', sm: 280 } },
    '& > .MuiButton-root': { flexShrink: 0, minHeight: 44, whiteSpace: 'nowrap' },
  }}>{children}</Stack>
}
