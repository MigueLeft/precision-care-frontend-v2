import { useRouterState } from '@tanstack/react-router'
import { formatPatientName, usePatient } from '@/features/patients'
import { MEDICAL_RECORD_TABS } from '@/features/medical-record'

type StaticDestination = '/' | '/pacientes' | '/citas' | '/especialistas' | '/ingresables'
type BreadcrumbLink = { to: StaticDestination }
  | { to: '/pacientes/$patientId/resumen'; params: { patientId: string } }
  | { to: '/especialistas/$specialistId'; params: { specialistId: string } }
export type Breadcrumb = { label: string; link?: BreadcrumbLink }

const PAGE_LABELS: Record<string, string> = {
  pacientes: 'Pacientes', citas: 'Citas', calendario: 'Calendario', catalogos: 'Catálogos',
  'usuarios-y-roles': 'Usuarios y roles', especialistas: 'Especialistas', contabilidad: 'Contabilidad',
  configuracion: 'Configuración', entregables: 'Entregables', ingresables: 'Ingresables', 'mi-cuenta': 'Mi cuenta',
}

export function useBreadcrumbs(): Breadcrumb[] {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const parts = pathname.split('/').filter(Boolean)
  const patientId = parts[0] === 'pacientes' && /^\d+$/.test(parts[1] ?? '') ? parts[1] : undefined
  const patient = usePatient(patientId ? Number(patientId) : undefined)
  if (!parts.length) return [{ label: 'Inicio' }]
  const crumbs: Breadcrumb[] = [{ label: 'Inicio', link: { to: '/' } }]
  if (patientId) {
    crumbs.push({ label: 'Pacientes', link: { to: '/pacientes' } })
    const record: Breadcrumb = { label: patient.data ? `Expediente de ${formatPatientName(patient.data)}` : `Expediente #${patientId}` }
    if (parts[2]) record.link = { to: '/pacientes/$patientId/resumen', params: { patientId } }
    crumbs.push(record)
    if (parts[2]) crumbs.push({ label: MEDICAL_RECORD_TABS.find((tab) => tab.slug === parts[2])?.label ?? 'Expediente' })
    return crumbs
  }
  if (parts[0] === 'especialistas' && parts[1]) {
    crumbs.push({ label: 'Especialistas', link: { to: '/especialistas' } })
    if (parts[1] === 'nuevo') crumbs.push({ label: 'Crear especialista' })
    else {
      crumbs.push({ label: `Especialista #${parts[1]}`, ...(parts[2] ? { link: { to: '/especialistas/$specialistId' as const, params: { specialistId: parts[1] } } } : {}) })
      if (parts[2]) crumbs.push({ label: 'Editar especialista' })
    }
    return crumbs
  }
  if (parts[0] === 'consultas' || (parts[0] === 'citas' && parts[1])) {
    crumbs.push({ label: 'Citas', link: { to: '/citas' } })
    crumbs.push({ label: parts[0] === 'consultas' ? `Consulta #${parts[1]}` : `Precarga de cita #${parts[1]}` })
    return crumbs
  }
  if (parts[0] === 'ingresables' && parts[1]) {
    crumbs.push({ label: 'Ingresables', link: { to: '/ingresables' } }, { label: 'Editor de ingresable' })
    return crumbs
  }
  crumbs.push({ label: PAGE_LABELS[parts[0]] ?? 'Página' })
  return crumbs
}
