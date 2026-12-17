export const MODULE_ORDER = [
  'pacientes',
  'citas',
  'contabilidad',
  'citas_todas',
  'citas_sin_confirmar',
  'consultas',
  'antecedentes',
  'medicamentos',
  'resultados_paraclinico',
  'ordenes_paraclinico',
  'antropometria',
  'estilo_vida',
  'prescripciones',
  'plantillas_nota',
  'plantillas_entregable',
  'entregables',
  'ingresables',
  'especialistas',
  'catalogos',
  'usuarios',
  'roles',
  'permisos',
]

const MODULE_LABELS: Record<string, string> = {
  contabilidad: 'Contabilidad',
  antropometria: 'Antropometría',
  antecedentes: 'Antecedentes',
  especialistas: 'Especialistas',
  citas: 'Citas',
  citas_todas: 'Ver todas las citas y consultas',
  citas_sin_confirmar: 'Ver citas sin confirmar',
  catalogos: 'Catálogos',
  plantillas_entregable: 'Plantillas de entregable',
  entregables: 'Entregables',
  pacientes: 'Pacientes',
  estilo_vida: 'Estilo de vida',
  resultados_paraclinico: 'Resultados de paraclínico',
  ordenes_paraclinico: 'Órdenes de paraclínico',
  prescripciones: 'Prescripciones',
  consultas: 'Consultas',
  medicamentos: 'Medicamentos',
  plantillas_nota: 'Plantillas de nota',
  permisos: 'Permisos',
  roles: 'Roles',
  usuarios: 'Usuarios',
  ingresables: 'Ingresables',
}

export function getModuleLabel(module: string): string {
  return MODULE_LABELS[module] ?? module
}

const ACTION_LABELS: Record<string, string> = {
  create: 'Crear',
  read: 'Leer',
  update: 'Editar',
  delete: 'Eliminar',
}

export function getActionLabel(action: string): string {
  return ACTION_LABELS[action] ?? action
}
