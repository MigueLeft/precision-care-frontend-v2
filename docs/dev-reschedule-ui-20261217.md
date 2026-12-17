# Reprogramación y ajustes de interfaz en dev

## Reprogramación

La operación crea otra cita y conserva el horario y los datos de la anterior. La cita original queda como «No asistió». El motivo y ambas citas quedan enlazados en el historial.

- Si el origen seleccionado es «El paciente no asistió», la cita futura queda confirmada. Para los otros orígenes se conserva el estado de reprogramación por paciente o clínica.
- La cita nueva conserva paciente, especialistas, tipo, modalidad, ubicación y precarga clínica.
- Las notas anteriores se copian conservando su autor y privacidad; los originales siguen disponibles como historial. La nota escrita al reprogramar pertenece a la cita nueva.
- Los pagos permanecen en la cita anterior y no se duplican.
- Se impide reprogramar dos veces desde la misma cita original; las siguientes reprogramaciones deben partir de la cita nueva.

La migración `20261217144331_brief_tomas` agrega una referencia nullable a la cita nueva en el historial. Es compatible con los registros anteriores y no altera sus datos.

## Interfaz

- Breadcrumbs con etiquetas legibles, enlaces tipados a páginas padre, navegación del expediente y separadores con mayor espacio.
- Filtros del calendario separados por ámbito, modalidad, especialista y estado. En móvil los filtros avanzados son plegables.
- Los estados seleccionados desaparecen del listado del selector de Citas.
- Precio y botón de ajuste alineados en Especialistas.
- Fecha junto al estado del pago; referencia junto al método. Se consulta el movimiento vigente del nuevo registro contable.
- Título «Ver citas sin confirmar» en la matriz de permisos.
- Botón «Crear concepto» con altura de 40 px.
- Calendario de fecha con altura según las semanas visibles; meses y años conservan navegación. Reloj digital de 152 px de contenido, con lista de horas desplazable y acciones compactas.

## Validación

- Build y lint del frontend; build y lint de archivos afectados del backend.
- Simulación reversible de la reprogramación con una cita pagada, dos notas anteriores y una nota nueva: se verificaron horario y pago originales, privacidad, copia de notas, estado activo de la nueva cita y bloqueo de repetición.
- Consulta contable ejecutada en modo lectura sobre `precision_dev`.
- Capturas con datos ficticios en escritorio y móvil: navegación del expediente, filtros, precio, contabilidad, configuración y desplegables de fecha/hora.
- Migración validada con reversión antes de su aplicación, respaldo de 109 tablas y 22.234 registros y comprobación de los valores de todas las columnas originales.

Producción no se modificó. Las capturas y los respaldos se conservan localmente fuera de Git.
