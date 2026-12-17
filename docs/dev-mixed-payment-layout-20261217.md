# Pago mixto y distribución del modal en dev

Actualiza el flujo de [cobros y abonos](dev-payment-installments-20261217.md).

- Concepto, fecha del movimiento, método de pago y referencia aparecen primero.
- El pago mixto muestra dos importes recibidos: USD y Bs, en una cuadrícula de dos columnas en escritorio. En pantallas pequeñas se apilan.
- Los Bs se calculan sobre el saldo pendiente después de los USD recibidos. Deuda de 100 USD, recepción de 20 USD y tasa de 894,89: se calculan 71.591,20 Bs para cubrir los 80 USD restantes.
- El importe en Bs se puede ajustar directamente, sin activar un check ni cambiar la tasa o su referencia del catálogo. Un importe menor deja el saldo correspondiente pendiente.
- Cambiar los USD recibidos o la tasa recalcula los Bs. «Recalcular Bs» permite volver al importe automático después de editarlo.
- 894,89 × 10 USD produce 8.948,90 Bs. Se puede ajustar manualmente a 8.948,88 Bs y se conserva el importe recibido exacto. El equivalente en USD mantiene el redondeo contable a centavos existente.
- Al registrar un abono se actualizan saldo e historial. Los importes quedan en cero para evitar repetir el cobro por accidente; ingresar otro monto o recalcular permite continuar.
- El estado de cuenta conserva su columna derecha de ancho fijo en escritorio. El formulario y el historial tienen desplazamiento independiente, con tipografía y espaciado más compactos en el resumen.
- Se mantiene el bloqueo de pagos por encima del saldo, la validación de tasas y las referencias obligatorias.

No cambia el contrato de pagos del backend ni el esquema de la base de datos. No requiere migración. Alcance exclusivo: dev.

Verificación: lint, build y revisión en navegador con datos ficticios a 1.440 × 1.000, 1.440 × 680 y 390 × 844. Se comprobaron las dos columnas, el orden de los campos, la posición del resumen durante el desplazamiento, ajustes de Bs con tasa guardada, abonos, pago final, bloqueo de sobrepago y rechazo de un segundo envío vacío.
