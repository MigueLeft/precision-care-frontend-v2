import { createFileRoute } from '@tanstack/react-router'
import { requireAnyPermission } from '@/features/identity'
// Cada sección aplica sus permisos; los colores pertenecen al usuario actual.
export const Route = createFileRoute('/_app/configuracion')({ beforeLoad: requireAnyPermission(['citas:read', 'catalogos:read', 'contabilidad:read']) })
