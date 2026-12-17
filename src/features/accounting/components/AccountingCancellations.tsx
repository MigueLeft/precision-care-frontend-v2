import { useState } from 'react'
import { Stack, Tab, Tabs } from '@mui/material'
import { AccountingTransactions } from './AccountingTransactions'
import { AccountingEntries } from './AccountingEntries'
import { FinancePayments } from './FinancePayments'

export function AccountingCancellations() {
  const [tab, setTab] = useState(0)
  return <Stack spacing={2}>
    <Tabs value={tab} onChange={(_, value: number) => setTab(value)} aria-label="Tipo de anulaciones" variant="scrollable" scrollButtons="auto">
      <Tab label="Movimientos" id="voided-ledger-tab" aria-controls="voided-records-panel" />
      <Tab label="Pagos anteriores" id="voided-appointments-tab" aria-controls="voided-records-panel" />
      <Tab label="Ventas y gastos anteriores" id="voided-entries-tab" aria-controls="voided-records-panel" />
    </Tabs>
    <div role="tabpanel" id="voided-records-panel" aria-labelledby={['voided-ledger-tab', 'voided-appointments-tab', 'voided-entries-tab'][tab]}>
      {tab === 0 ? <FinancePayments voidedOnly /> : tab === 1 ? <AccountingTransactions voidedOnly /> : <AccountingEntries kind="all" voidedOnly />}
    </div>
  </Stack>
}
