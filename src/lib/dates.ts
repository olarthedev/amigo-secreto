import "server-only";

/**
 * Toda fecha visible en la UI se formatea aquí, en el servidor, con una zona horaria
 * fija. Los componentes cliente solo reciben el string ya formateado: así el texto no
 * cambia entre el render del servidor y la hidratación en el navegador (que puede estar
 * en otra zona horaria), evitando el error "Text content did not match".
 */

const TZ = "America/Bogota";

// Intl inserta a veces espacios especiales (narrow no-break, no-break) que algunos
// motores JS representan distinto entre Node y el navegador.
function normalizeSpaces(s: string) {
  return s.replace(/[  ]/g, " ");
}

/** "domingo" */
export function formatEventWeekday(iso: string) {
  return normalizeSpaces(new Intl.DateTimeFormat("es-CO", { timeZone: TZ, weekday: "long" }).format(new Date(iso)));
}

/** "domingo, 6 de diciembre, 8:00 p. m." */
export function formatEventDateTime(iso: string) {
  return normalizeSpaces(
    new Intl.DateTimeFormat("es-CO", {
      timeZone: TZ,
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso)),
  );
}

/**
 * Para fechas sin hora tipo "YYYY-MM-DD" (como clue_start_date). Se formatea en UTC para
 * que el día mostrado nunca cambie según la zona horaria de quien la renderiza.
 */
export function formatCalendarDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return normalizeSpaces(
    new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(
      new Date(Date.UTC(y, m - 1, d)),
    ),
  );
}

/** Suma días a una fecha "YYYY-MM-DD" sin que la zona horaria la corra de día. */
export function addDaysToCalendarDate(dateStr: string, days: number) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
