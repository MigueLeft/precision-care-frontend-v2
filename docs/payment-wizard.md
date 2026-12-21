# Wizard de pagos — dev

1. Conceptos: importe original, cobros anteriores y productos/servicios con cantidad y precio unitario USD ajustable. Los adicionales pertenecen a la misma cuenta.
2. Pago: abono o pago completo; USD, Bs o mixto; método por moneda y tasa manual. El abono mixto separa USD recibidos del monto USD a convertir en Bs. Los Bs son ajustables y actualizan su equivalente. En pago completo se calculan los Bs restantes. Se conservan las referencias requeridas por los métodos.
3. Confirmación: revisión de conceptos, importes, métodos, fecha, tasa y saldo final antes de guardar. Navegar o cancelar no escribe en la base. Los reintentos usan una clave de idempotencia.

Se conservan anulaciones y vista de historial para cuentas saldadas o usuarios sin permiso de cobro. La edición mantiene motivo e historial sin agregar conceptos. Los gastos mantienen su flujo con métodos por moneda.

Requiere el backend dev con GET/POST /accounting/ledger/checkout y las migraciones 20261221135603_bent_spyke y 20261221152314_wizard_payment_references. La integración se realiza sobre origin/dev, conservando sus cambios recientes. No incluye cambios de producción.
