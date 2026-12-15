import { Box, Chip, Tooltip, Typography } from '@mui/material'
import type { AutocompleteRenderValueGetItemProps } from '@mui/material/Autocomplete'
type Props = { labels: string[]; getItemProps: AutocompleteRenderValueGetItemProps<true> }
export function CompactSelectedValues({ labels, getItemProps }: Props) {
  if (!labels.length) return null
  const { key, ...itemProps } = getItemProps({ index: 0 })
  return <Tooltip title={labels.join(', ')}>
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, minWidth: 0, maxWidth: '100%', overflow: 'hidden', flexShrink: 1 }}>
      <Chip {...itemProps} key={key} size="small" label={labels[0]} sx={{ minWidth: 0, flexShrink: 1, maxWidth: '100%', '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' } }} />
      {labels.length > 1 && <Typography component="span" sx={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }} aria-label={`${labels.length - 1} selecciones adicionales`}>+{labels.length - 1}</Typography>}
    </Box>
  </Tooltip>
}
