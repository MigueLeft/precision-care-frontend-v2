import { createLazyFileRoute } from '@tanstack/react-router'
import { AccountingCatalogPage } from '@/features/accounting'

export const Route = createLazyFileRoute('/_app/configuracion')({ component: AccountingCatalogPage })
