# Citas y contabilidad en dev

## Reglas acordadas

- Los tipos de cita se administran en Catálogos. La migración conserva el enum original y agrega una referencia al catálogo: Primera consulta, Con especialista y Control mantienen su correspondencia.
- La ubicación del paciente en telemedicina pertenece a la cita: país, estado/provincia y ciudad.
- Varias citas sin confirmar pueden tener horarios tentativos coincidentes. La confirmación exige revisar fecha, hora y duración, y verifica disponibilidad.
- La cuenta se mantiene en USD. Los abonos registran USD y Bs por separado; el equivalente es USD recibido + Bs recibidos / tasa. Se redondea el equivalente a centavos de USD.
- Las tasas pueden seleccionarse por fecha o introducirse manualmente. El movimiento conserva la tasa aplicada aunque cambie el catálogo.
- Toda diferencia queda pendiente. No se aplican ajustes para perdonar saldos. No se permiten abonos que excedan el saldo.
- Editar un movimiento requiere motivo y versión vigente. Se conservan los valores anteriores y nuevos, el usuario y la fecha. La edición actualiza el saldo.
- Las ventas usan productos o servicios del catálogo, con precio ajustable en USD para cada venta. Su cobro permite ajustar los importes recibidos en USD y Bs.
- Los conceptos de gastos fijos son reutilizables y se registran manualmente. Los gastos ocasionales no requieren catálogo.
- La auditoría separa ingresos de citas, ingresos de productos/servicios y gastos; muestra USD, Bs y su equivalente usando la tasa de cada movimiento.

## Publicación en dev

Integrado sobre origin/dev actualizado, conservando filtros, búsqueda, reprogramación con motivo, anulaciones y referencias de pago.

## Migración aplicada

20261217141021_groovy_malice consolida el catálogo de tipos, la ubicación de telemedicina, las cuentas, los pagos, las revisiones y la sincronización de precios. Su snapshot parte del esquema vigente de dev.

Aplicada el 17 de diciembre de 2026 exclusivamente en precision_dev, en una transacción con comprobaciones de integridad antes de confirmar.

- Respaldo local privado: 104 tablas y 22.160 registros, excluido de Git.
- Se conservaron los valores de todas las columnas anteriores de las 104 tablas originales.
- Resultado: 3 tipos de cita, 36 cuentas y 15 movimientos históricos con 15 revisiones.
- Cero citas con tipo anterior sin correspondencia en el catálogo.
- Se conservaron los catálogos, movimientos y referencias de pago anteriores.

## Verificación

- Build de frontend y backend integrados sobre dev actualizado.
- Lint completo del frontend y lint sin autofix del backend afectado.
- Simulación reversible e integridad de todas las tablas originales.
- Revisión visual con datos ficticios en escritorio y móvil.
- Ejemplo: 20 USD + 3.900 Bs a tasa 50 abonan 98 USD y dejan 2 USD pendientes.

Producción no se modificó. La publicación en origin/dev permite continuar el despliegue configurado para esa rama.
