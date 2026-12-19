import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { API } from './acceso';

type Fila = Record<string, number | string | null>;
type Catalogo = Record<string, Fila[]>;

// El empaquetador del portfolio incluye solo los datos de ejemplo, nunca MySQL.
export const muestra = (globalThis as typeof globalThis & { OLIMPO_DEMO?: Catalogo }).OLIMPO_DEMO;

const claves = new Map(Object.entries({
  dios: 'Id', batallas: 'BatallaId', mito: 'Id', bibliografias: 'BibliografiaId',
  actualentes: 'ActualenteId', modo_transporte: 'Modo_TransporteId'
}));

const responder = (dato: unknown, status = 200) =>
  of(new HttpResponse({ body: structuredClone(dato), status }));
const rechazar = (status: number) => throwError(() => new HttpErrorResponse({ status }));

// Este interceptor solo se registra en la edición estática. No envía solicitudes.
export function demoPortfolio(datos: Catalogo): HttpInterceptorFn {
  return req => {
    if (!req.url.startsWith(API + '/')) return rechazar(404);
    const [ruta, segundo, tercero] = req.url.slice(API.length + 1).split('/');
    const tabla = ruta === 'mitos' ? 'mito' : ruta;
    const id = Number(segundo);
    const cuerpo = req.body as Fila;
    const enlaces = datos['diosbatallas'];
    if (ruta === 'acceso') return responder({ demo: true, editor: true });
    if (ruta === 'diosbatallas') {
      if (req.method === 'GET') return responder(enlaces);
      if (req.method === 'DELETE') {
        datos[ruta] = enlaces.filter(r => r['DiosId'] !== id || r['BatallaId'] !== Number(tercero));
      } else if (req.method === 'PUT') {
        const ids = (req.body as { BatallasIds: number[] }).BatallasIds;
        datos[ruta] = enlaces.filter(r => r['DiosId'] !== id)
          .concat(ids.map(BatallaId => ({ DiosId: id, BatallaId })));
      } else return rechazar(405);
      return responder(null, 204);
    }
    const clave = claves.get(tabla);
    if (!clave) return rechazar(404);
    const filas = datos[tabla];
    if (req.method === 'GET' && segundo === 'dios') {
      if (tabla === 'batallas') {
        const ids = new Set(enlaces.filter(r => r['DiosId'] === Number(tercero)).map(r => r['BatallaId']));
        return responder(filas.filter(r => ids.has(r[clave])));
      }
      return responder(filas.filter(r => r['DiosId'] === Number(tercero)));
    }
    if (req.method === 'GET' && !segundo) return responder(filas);
    if (req.method === 'POST') {
      const nuevo = 1 + filas.reduce((max, r) => Math.max(max, Number(r[clave])), 0);
      const fila = { ...cuerpo, [clave]: nuevo };
      filas.push(fila);
      return responder(fila, 201);
    }
    const indice = filas.findIndex(r => r[clave] === id);
    if (indice < 0) return rechazar(404);
    if (req.method === 'GET') return responder(filas[indice]);
    if (req.method === 'PUT') {
      filas[indice] = { ...filas[indice], ...cuerpo, [clave]: id };
      return responder(filas[indice]);
    }
    if (req.method !== 'DELETE') return rechazar(405);
    filas.splice(indice, 1);
    if (tabla === 'dios') {
      for (const nombre of ['diosbatallas', 'mito', 'bibliografias', 'actualentes', 'modo_transporte']) {
        datos[nombre] = datos[nombre].filter(r => r['DiosId'] !== id);
      }
    } else if (tabla === 'batallas') {
      datos['diosbatallas'] = enlaces.filter(r => r['BatallaId'] !== id);
    }
    return responder(null, 204);
  };
}
