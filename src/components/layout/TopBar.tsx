import { useState } from 'react'
import { Box, Stack, IconButton, ButtonGroup, Button } from '@mui/material'
import { AppBreadcrumbs } from './AppBreadcrumbs'
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import { useBreadcrumbs } from '@/hooks/useBreadcrumbs'

export function TopBar() {
  const breadcrumbs = useBreadcrumbs()
  // Selector visual únicamente — no hay sistema de i18n real implementado todavía.
  const [language, setLanguage] = useState<'ES' | 'EN'>('ES')

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        px: { xs: 2, sm: 4 },
        py: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <AppBreadcrumbs items={breadcrumbs} />

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'flex-end', flexShrink: 0 }}>
        <ButtonGroup size="small" aria-label="Idioma">
          {(['ES', 'EN'] as const).map((option) => (
            <Button
              key={option}
              variant={language === option ? 'contained' : 'outlined'}
              onClick={() => setLanguage(option)}
              sx={{ minWidth: 44, px: 1 }}
            >
              {option}
            </Button>
          ))}
        </ButtonGroup>
        <IconButton size="small" aria-label="Notificaciones">
          <NotificationsNoneOutlinedIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <IconButton size="small" aria-label="Ayuda">
          <HelpOutlineOutlinedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Stack>
    </Box>
  )
}
