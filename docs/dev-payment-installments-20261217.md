# Cobros y abonos en dev

La disposición y el cálculo actuales del pago mixto se detallan en [Pago mixto y distribución del modal](dev-mixed-payment-layout-20261217.md).

## Comportamiento

- El modal consulta el total, lo abonado, el saldo y el historial de la cuenta antes de cobrar. Abrirlo no crea una cuenta ni registra pagos.
- Se puede pagar el saldo completo o registrar un abono. Reducir el monto en USD selecciona automáticamente un abono parcial.
- Las monedas disponibles son solo USD, solo Bs y USD + Bs. En solo Bs, el monto en USD es una referencia editable: los Bs se calculan automáticamente con la tasa seleccionada por fecha o introducida manualmente. El USD recibido se registra como cero.
- En un pago mixto se indica el monto del pago en USD y la parte recibida en USD. La diferencia se convierte automáticamente a Bs.
- Se conserva la opción de ajustar manualmente los Bs. El saldo se calcula con los importes efectivamente recibidos y la tasa aplicada; cualquier diferencia queda pendiente.
- El modal permanece abierto después de registrar un pago, actualiza el saldo y muestra el historial paginado. Se pueden registrar nuevos abonos hasta saldar la deuda.
- El historial y Transacciones muestran los Bs recibidos primero, con la tasa y el equivalente en USD debajo. En pagos mixtos también aparece el USD recibido.
- Las cuentas saldadas conservan el acceso a «Ver pagos». La edición de movimientos sigue requiriendo motivo y conserva sus revisiones.

## Contrato

`GET /accounting/ledger/appointments/:id/payment-context` y `GET /accounting/ledger/charges/:id/payment-context` requieren `contabilidad:read`.

Ambos aceptan `page` (predeterminado 1) y `pageSize` (predeterminado 5, máximo 25). Devuelven `chargeId`, `totalUsd`, `collectedUsd`, `balanceUsd`, `payable`, `paymentCount`, `page`, `pageSize` y `payments`. El saldo y la página de movimientos se leen en una sola consulta.

Se reutiliza el registro atómico existente de pagos y revisiones. No hay cambios de esquema ni migraciones para esta corrección. Su alcance es exclusivamente dev.

## Ejemplos de verificación

- Deuda de 100 USD; abono en Bs de referencia 25 USD, tasa 50: registra 1.250 Bs, cero USD recibidos, equivalente de 25 USD y saldo de 75 USD.
- Sobre ese saldo, pago mixto de referencia 40 USD con 20 USD recibidos y tasa 50: calcula 1.000 Bs, abona 40 USD y deja 35 USD.
- Un pago final de 35 USD salda la cuenta y mantiene los tres movimientos visibles.
- Deuda de 100 USD; 20 USD + 3.900 Bs a tasa 50: abona 98 USD y mantiene 2 USD pendientes.
- Un intento de exceder el saldo se rechaza sin registrar otro movimiento.
