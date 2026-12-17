import { useState } from 'react'
import { FinanceCatalogsTab } from '@/features/accounting'
import { Typography, Box, Tabs, Tab } from '@mui/material'
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined'
import ListOutlinedIcon from '@mui/icons-material/ListOutlined'
import AccessibilityNewOutlinedIcon from '@mui/icons-material/AccessibilityNewOutlined'
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined'
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined'
import CoronavirusOutlinedIcon from '@mui/icons-material/CoronavirusOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined'
import { MedicationsTab } from './MedicationsTab'
import { ParaclinicalsTab } from './ParaclinicalsTab'
import { SymptomsTab } from './SymptomsTab'
import { AllergiesTab } from './AllergiesTab'
import { DiseasesTab } from './DiseasesTab'
import { DemographicListsTab } from './DemographicListsTab'
import { BodySystemsTab } from './BodySystemsTab'
import { MedicalSpecialtiesTab } from './MedicalSpecialtiesTab'
import { AntecedentCatalogsTab } from './AntecedentCatalogsTab'
import { ReferralProvidersTab } from './ReferralProvidersTab'
import { AppointmentTypesTab } from './AppointmentTypesTab'
import { PaymentMethodsTab } from './PaymentMethodsTab'

const TABS = [
  { label: 'Medicamentos', icon: LinkOutlinedIcon },
  { label: 'Paraclínicos', icon: ScienceOutlinedIcon },
  { label: 'Síntomas', icon: MonitorHeartOutlinedIcon },
  { label: 'Alergias', icon: WarningAmberOutlinedIcon },
  { label: 'Enfermedades', icon: CoronavirusOutlinedIcon },
  { label: 'Aparatos / Sistemas', icon: AccessibilityNewOutlinedIcon },
  { label: 'Especialidades', icon: LocalHospitalOutlinedIcon },
  { label: 'Listas demográficas', icon: ListOutlinedIcon },
  { label: 'Cirugías y hospitalizaciones', icon: HistoryOutlinedIcon },
  { label: 'Centros de referencia', icon: ApartmentOutlinedIcon },
  { label: 'Métodos de pago', icon: ListOutlinedIcon },
  { label: 'Tipos de cita', icon: ListOutlinedIcon },
  { label: 'Contabilidad', icon: ListOutlinedIcon },
] as const

export function CatalogsPage() {
  const [tab, setTab] = useState(0)

  return (
    <Box>
      <Typography variant="h1" sx={{ mb: 0.5 }}>
        Catálogos
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Gestión de catálogos clínicos y listas de referencia del sistema
      </Typography>

      <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable" scrollButtons="auto" sx={{ mb: 3 }}>
        {TABS.map(({ label, icon: Icon }) => (
          <Tab key={label} label={label} icon={<Icon sx={{ fontSize: 18 }} />} iconPosition="start" />
        ))}
      </Tabs>

      {tab === 0 && <MedicationsTab />}
      {tab === 1 && <ParaclinicalsTab />}
      {tab === 2 && <SymptomsTab />}
      {tab === 3 && <AllergiesTab />}
      {tab === 4 && <DiseasesTab />}
      {tab === 5 && <BodySystemsTab />}
      {tab === 6 && <MedicalSpecialtiesTab />}
      {tab === 7 && <DemographicListsTab />}
      {tab === 8 && <AntecedentCatalogsTab />}
      {tab === 9 && <ReferralProvidersTab />}
      {tab === 10 && <PaymentMethodsTab />}
      {tab === 11 && <AppointmentTypesTab />}
      {tab === 12 && <FinanceCatalogsTab />}
    </Box>
  )
}
