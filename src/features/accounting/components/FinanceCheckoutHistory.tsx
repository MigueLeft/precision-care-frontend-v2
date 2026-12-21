import { useState } from 'react'
import { Alert, Button, Stack } from '@mui/material'
import { usePaymentContext } from '../hooks/useFinance'
import { ChargePaymentHistory } from './ChargePaymentHistory'

export function FinanceCheckoutHistory({ chargeId }: { chargeId: number }) {
  const [page, setPage] = useState(1)
  const query = usePaymentContext('charges', chargeId, page)
  return <details>
    <summary>Historial de pagos de la cuenta</summary>
    <Stack sx={{ pt: 2 }}>
      {query.isError && <Alert severity="error">No se pudo cargar el historial. <Button onClick={() => void query.refetch()}>Reintentar</Button></Alert>}
      {query.data && <ChargePaymentHistory context={query.data} loading={query.isFetching} onPageChange={setPage} />}
    </Stack>
  </details>
}
