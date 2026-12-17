import { useState } from 'react'
import { Stack, Tab, Tabs, Typography } from '@mui/material'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { Link } from '@tanstack/react-router'
import { AccountingCancellations } from './AccountingCancellations'
import { AccountingAppointments } from './AccountingAppointments'
import { FinanceAudit } from './FinanceAudit'
import { FinancePayments } from './FinancePayments'
import { FinanceSales } from './FinanceSales'

const TAB_IDS = ['accounting-payments-tab', 'accounting-transactions-tab', 'accounting-audit-tab', 'accounting-sales-tab', 'accounting-cancellations-tab'] as const

export function AccountingPage() {
  const [tab, setTab] = useState(0)
  return (
    <Stack spacing={2.5}>
      <Stack spacing={0.5}><Typography variant="h1">Contabilidad</Typography><Typography color="text.secondary">Cobros de citas, ventas, gastos y saldo neto.</Typography><Link to="/configuracion">Configurar catálogos de productos, servicios y gastos</Link></Stack>
      <Tabs value={tab} onChange={(_, value: number) => setTab(value)} aria-label="Vistas de contabilidad" variant="scrollable" scrollButtons="auto">
        <Tab label="Citas y pagos" id="accounting-payments-tab" aria-controls="accounting-panel" />
        <Tab label="Transacciones y gastos" id="accounting-transactions-tab" aria-controls="accounting-panel" />
        <Tab label="Auditoría" id="accounting-audit-tab" aria-controls="accounting-panel" />
        <Tab label="Ventas y saldos" id="accounting-sales-tab" aria-controls="accounting-panel" />
        <Tab label="Anulaciones" id="accounting-cancellations-tab" aria-controls="accounting-panel" />
      </Tabs>
      <ErrorBoundary resetKey={tab} title="No se pudo mostrar contabilidad">
        <div role="tabpanel" id="accounting-panel" aria-labelledby={TAB_IDS[tab]}>
          {tab === 0 ? <AccountingAppointments /> : tab === 1 ? <FinancePayments /> : tab === 2 ? <FinanceAudit /> : tab === 4 ? <AccountingCancellations /> : <FinanceSales />}
        </div>
      </ErrorBoundary>
    </Stack>
  )
}
