# Citas y seguimiento en desarrollo

- **Citas → detalle → Reprogramar cita:** selecciona una sola fecha, la hora de inicio y la hora de fin. El estado es obligatorio: **Reprogramada por paciente**, **Reprogramada por clínica** o **No asistió**. Indica el motivo. El historial conserva horarios, estado anterior y elegido, autor y fecha, mostrando el último cambio primero. El precio y los pagos se mantienen. Las citas con inasistencia pueden volver a reprogramarse mientras no tengan consulta iniciada.
- **Cancelar cita:** selecciona **Cancelada por paciente**, **Cancelada por clínica** o **No asistió**; la cita se conserva. El mismo formulario se usa en escritorio y en la agenda móvil.
- **Nota personal:** se puede añadir durante la reprogramación o desde el detalle antes de iniciar. Solo la ve su autor, salvo que marque **Ver especialista**; en ese caso también la ven los especialistas asignados. El autor puede editar el texto y su visibilidad o eliminar la nota, incluso después de iniciar la consulta. Las versiones anteriores y las notas eliminadas se conservan para auditoría.
- **Configuración → Pendientes:** crea grupos, por ejemplo Hoja Blanca, con nomenclaturas y descripciones como ECO / Ecocardiograma o LAB / Laboratorios. Los grupos pueden editarse o desactivarse sin alterar los pendientes registrados anteriormente.
- **Finalizar consulta:** selecciona los checks que quedan pendientes. El detalle de la siguiente cita muestra esos elementos antes de iniciar la consulta. Permanecen activos hasta pulsar **Marcar como resuelto**; la resolución conserva usuario y fecha.
- **Configuración → Mi calendario:** guarda un color por estado para la cuenta actual. Se aplica al calendario y la agenda móvil y se conserva al cambiar de dispositivo. Los colores de otras cuentas no se modifican.
- **Configuración → Productos, servicios y gastos:** conserva los catálogos contables y el botón para volver a Contabilidad.

Las acciones de configuración y los botones se muestran según los permisos existentes. El servidor aplica la privacidad de las notas, la pertenencia de los pendientes al paciente y el aislamiento de los colores por usuario.

- **Citas:** muestra exclusivamente la lista, ordenada por fecha y hora vigente descendente, con ID descendente para desempatar. Reprogramar actualiza esa posición. Conserva sus filtros y acciones.
- **Calendario:** reúne las cuadrículas de día, semana y mes. Se busca por paciente o motivo; alcance, modalidad, especialista y estados se eligen con chips. Se pueden combinar estados, mostrar todos o desmarcarlos todos para vaciar la vista.
- **Fechas y horas:** los campos abren DateCalendar y DigitalClock en desplegables. Los valores que recibe la API conservan sus formatos originales, incluidas las fechas parciales de antecedentes.
- **Selectores:** mantienen una altura fija y las selecciones múltiples muestran el primer elemento y el contador de elementos adicionales. La captura de paraclínicos dentro de la consulta conserva sus selecciones desplegadas.
- **Contabilidad:** los filtros de cada sección se alinean en fila y se ajustan al espacio disponible en pantallas pequeñas.

Los dos nuevos estados de reprogramación aparecen en filtros, calendario y configuración de colores personales. Los colores ya guardados se conservan y se completan con los valores predeterminados que falten. Esta entrega y sus migraciones aditivas se aplican solo en dev.
