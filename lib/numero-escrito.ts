/**
 * Cómo se lee y se escribe un monto en el formato de aquí: 8.475,50.
 *
 * Vive aparte del campo porque es la parte que se puede probar sola, y porque
 * de aquí salió un error que multiplicaba sueldos por cien: el campo mostraba
 * para editar lo que devuelve `String(84.75)` —o sea "84.75", con punto— y al
 * salir lo volvía a leer con una regla que trata el punto como separador de
 * miles. Entraba 84,75 y salía 8.475 sin que nadie tocara nada
 * (AC Consulting, 2026-12-01).
 */

/** Lo que se ve cuando el campo no está en foco: 8.475,50 */
export function formatearMonto(n: number): string {
  if (!n) return "";
  const [entero, decimales] = n.toString().split(".");
  const conMiles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimales ? `${conMiles},${decimales}` : conMiles;
}

/**
 * Lo que se pone en el campo al entrar a editarlo: 84,75.
 *
 * Sin separador de miles, porque estorba al escribir, pero con coma decimal,
 * que es lo que `leerMonto` espera y lo que la persona acaba de ver.
 */
export function montoParaEditar(n: number): string {
  return n ? n.toString().replace(".", ",") : "";
}

/**
 * El número que hay detrás de lo que la persona escribió.
 *
 * El separador decimal es el ÚLTIMO punto o coma que aparezca; lo de antes es
 * agrupación de miles y se descarta. La única duda real es un punto solo:
 * "84.75" es ochenta y cuatro con setenta y cinco, pero "8.475" son ocho mil
 * cuatrocientos setenta y cinco, que es justo como se muestra el monto cuando
 * el campo no está en foco. Se resuelve por la cantidad de dígitos que lo
 * siguen: tres exactos y sin coma en el texto es agrupación de miles.
 */
export function leerMonto(escrito: string): number {
  const limpio = escrito.trim();
  if (!limpio) return 0;

  const negativo = limpio.startsWith("-");
  const soloDigitosYSeparadores = limpio.replace(/[^\d.,]/g, "");
  if (!soloDigitosYSeparadores) return 0;

  const ultimaComa = soloDigitosYSeparadores.lastIndexOf(",");
  const ultimoPunto = soloDigitosYSeparadores.lastIndexOf(".");
  const corte = Math.max(ultimaComa, ultimoPunto);

  const soloDigitos = (s: string) => s.replace(/\D/g, "");

  let valor: number;
  if (corte === -1) {
    valor = Number(soloDigitos(soloDigitosYSeparadores)) || 0;
  } else {
    const siguientes = soloDigitosYSeparadores.slice(corte + 1);
    const esMiles =
      soloDigitosYSeparadores[corte] === "."
      && ultimaComa === -1
      && /^\d{3}$/.test(siguientes);

    if (esMiles) {
      valor = Number(soloDigitos(soloDigitosYSeparadores)) || 0;
    } else {
      const entero = soloDigitos(soloDigitosYSeparadores.slice(0, corte));
      const decimales = soloDigitos(siguientes);
      valor = Number(`${entero || "0"}.${decimales || "0"}`) || 0;
    }
  }

  return negativo ? -valor : valor;
}
