/**
 * Colombia no tiene horario de verano: su offset es siempre -05:00. Estas funciones
 * convierten entre ese reloj fijo y el valor de un <input type="datetime-local">, sin
 * depender de la zona horaria de quien ejecuta el código (servidor o navegador), por lo
 * que son seguras de usar tanto en cliente como en servidor.
 */

const BOGOTA_OFFSET_MINUTES = 5 * 60;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** ISO en UTC (como viene de la base) → "YYYY-MM-DDTHH:mm" en hora de Bogotá. */
export function toBogotaDatetimeLocal(utcIso: string): string {
  const shifted = new Date(new Date(utcIso).getTime() - BOGOTA_OFFSET_MINUTES * 60_000);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(
    shifted.getUTCHours(),
  )}:${pad(shifted.getUTCMinutes())}`;
}

/** Valor de un <input type="datetime-local"> (siempre hora de Bogotá) → ISO listo para guardar en timestamptz. */
export function fromBogotaDatetimeLocal(localValue: string): string {
  return `${localValue}:00-05:00`;
}
