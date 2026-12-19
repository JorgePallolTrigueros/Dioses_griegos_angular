'use strict';

function error(status, mensaje) {
  throw Object.assign(new Error(mensaje), { status });
}

function idPositivo(valor) {
  if (typeof valor === 'string' && /^\d+$/.test(valor)) valor = Number(valor);
  if (!Number.isSafeInteger(valor) || valor < 1) error(400, 'Identificador no válido');
  return valor;
}

module.exports = { error, idPositivo };
