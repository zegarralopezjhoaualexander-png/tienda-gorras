export function precioACentimos(valor) {
  const texto = String(valor).trim();
  const coincidencia = /^(\d+)(?:\.(\d+))?$/.exec(texto);

  if (!coincidencia) {
    throw new Error(`Precio inválido: ${texto}`);
  }

  const enteros = Number(coincidencia[1]);
  const decimales = (coincidencia[2] ?? "").padEnd(3, "0");
  let centimos = enteros * 100 + Number(decimales.slice(0, 2));

  if (Number(decimales[2]) >= 5) {
    centimos += 1;
  }

  return centimos;
}

export function calcularDescuentoCentimos(subtotalCentimos, porcentaje) {
  return Math.floor((subtotalCentimos * porcentaje + 50) / 100);
}

export function centimosADecimal(centimos) {
  const parteEntera = Math.floor(centimos / 100);
  const parteDecimal = String(centimos % 100).padStart(2, "0");
  return `${parteEntera}.${parteDecimal}`;
}
