# Tipos de cita y ajustes del flujo en dev

- Catálogos permite asignar un tipo de cita a uno o varios especialistas y filtrar la lista por especialista. El formulario de citas muestra los tipos activos del especialista seleccionado y limpia la selección al cambiarlo. El backend valida esa asignación.
- La migración aditiva `20261217210431_appointment-type-specialists` conserva los tipos y las citas anteriores. Asigna inicialmente los tipos existentes a los especialistas actuales. Desasignar un especialista conserva la relación como inactiva y no altera citas históricas. Los especialistas nuevos requieren asignación explícita de sus tipos.
- Una cita existente conserva su tipo histórico aunque luego se desactive o desasigne. Cambiar el especialista exige seleccionar un tipo válido para el nuevo especialista. Se conservan los especialistas acompañantes al editar.
- El selector de hora vuelve a mostrar hora, minutos y a. m./p. m. por separado. Los calendarios mantienen el componente actual. Las citas nuevas duran 60 minutos por defecto; las existentes conservan su duración.
- Al crear una cita se puede agregar una nota privada opcional y decidir si se comparte con el especialista. Se guarda en la misma operación que la cita y conserva las reglas de acceso de las notas personales.
- Confirmar una cita programada o reprogramada permite cambiar fecha, hora y duración desde el modal. Se exigen ambos extremos del horario, una fecha futura y disponibilidad. Cambiar el horario de una cita ya confirmada sigue pasando por Reprogramar.
- Reprogramar por «no asistió» mantiene la cita original como inasistencia y crea otra sin confirmar. Su horario es tentativo y se verifica al confirmar. Las notas se conservan y la nota nueva pertenece a la nueva cita.
- Todos los campos numéricos de contabilidad conservan el texto vacío durante la edición: importes, tasas, descuentos, precios y cantidades. Los cálculos y las validaciones conservan sus tipos numéricos.
- En Citas y pagos vuelve la acción «Anular cobros», protegida por `contabilidad:delete`. En Transacciones se puede anular un ingreso o gasto individual indicando motivo. Anular un abono restituye únicamente su equivalente al saldo, conserva los demás pagos y registra los valores anteriores y nuevos en auditoría.
- Anulaciones muestra los movimientos del libro contable actual y conserva el acceso a los historiales anteriores.

## Contratos

Los tipos de cita incluyen `specialistIds: number[]`. Guardarlos acepta la lista de especialistas. Las creaciones nuevas requieren al menos uno; las actualizaciones de clientes anteriores que omitan la lista conservan las asignaciones existentes.

Crear cita acepta `note?: { content: string; sharedWithSpecialist: boolean }`, con contenido no vacío de hasta 5.000 caracteres. La respuesta habitual de la cita conserva su formato y no expone la nota privada.

`DELETE /accounting/ledger/payments/:id` requiere `contabilidad:delete` y `{ version, reason }`. `reason` tiene entre 5 y 500 caracteres. Un movimiento ya anulado o con versión desactualizada se rechaza sin cambiar el saldo. `GET /accounting/ledger/payments?voided=true` devuelve únicamente anulaciones.

## Verificación

Build y lint de ambos repositorios; revisión del formulario y de contabilidad con datos ficticios en escritorio y móvil; comprobación de confirmación en los tres estados pendientes; simulación transaccional revertida de asignaciones, creación con nota, reprogramación y anulaciones. El respaldo privado y los hashes verifican la conservación de las 109 tablas originales de dev.

Alcance exclusivo: `dev` / `precision_dev`.

Migración aplicada el 17 de diciembre de 2026 en una transacción: se conservaron las 109 tablas originales y sus 22.261 registros, y se crearon 9 asignaciones iniciales para los 3 tipos existentes. Se verificaron después las respuestas del catálogo, el rechazo de asignaciones inválidas y el filtro de anulaciones. El respaldo recuperable permanece privado y excluido de Git.
