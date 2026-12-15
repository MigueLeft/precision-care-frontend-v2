import { useState } from 'react'
import { Alert, Stack, Tab, Tabs, Typography } from '@mui/material'
import { useCan } from '@/features/identity'
import { AccountingCatalogPage } from '@/features/accounting'
import { CalendarColorsSettings } from './CalendarColorsSettings'
import { PendingTemplatesSettings } from './PendingTemplatesSettings'
export function WorkflowSettingsPage() {
  const { can } = useCan()
  const sections = [
    { id: 'calendar', label: 'Mi calendario', allowed: can('citas:read') },
    { id: 'pending', label: 'Pendientes', allowed: can('catalogos:read') },
    { id: 'accounting', label: 'Productos, servicios y gastos', allowed: can('contabilidad:read') },
  ].filter((section) => section.allowed)
  const [selected, setSelected] = useState<string | null>(null)
  const active = sections.some((section) => section.id === selected) ? selected : sections[0]?.id
  return <Stack spacing={3}>
    <Typography variant="h1">Configuración</Typography>
    {!sections.length ? <Alert severity="info">No tienes permisos para configurar estas opciones.</Alert> : <>
      <Tabs value={active} onChange={(_, value: string) => setSelected(value)} variant="scrollable" scrollButtons="auto" aria-label="Opciones de configuración">
        {sections.map((section) => <Tab key={section.id} id={`settings-tab-${section.id}`} aria-controls={`settings-panel-${section.id}`} value={section.id} label={section.label} />)}
      </Tabs>
      <Stack role="tabpanel" id={`settings-panel-${active}`} aria-labelledby={`settings-tab-${active}`}>
        {active === 'calendar' && <CalendarColorsSettings />}
        {active === 'pending' && <PendingTemplatesSettings />}
        {active === 'accounting' && <AccountingCatalogPage />}
      </Stack>
    </>}
  </Stack>
}
