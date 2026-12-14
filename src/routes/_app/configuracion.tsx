import { createFileRoute } from '@tanstack/react-router'
import { requirePermission } from '@/features/identity'

export const Route = createFileRoute('/_app/configuracion')({ beforeLoad: requirePermission('contabilidad:read') })
