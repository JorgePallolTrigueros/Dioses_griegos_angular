import { inject, Injectable, isDevMode, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

export const API = isDevMode() ? 'http://localhost:8080/v1' : '/v1';

@Injectable({ providedIn: 'root' })
export class Acceso {
  private readonly http = inject(HttpClient);
  readonly demo = signal(false);
  readonly editor = signal(false);
  private clave = '';

  comprobar(clave = '') {
    const headers: Record<string, string> = {};
    if (clave) headers['Authorization'] = 'Bearer ' + clave;
    return this.http.get<{ demo: boolean; editor: boolean }>(API + '/acceso', { headers }).pipe(
      tap(estado => {
        this.demo.set(estado.demo);
        this.editor.set(estado.editor);
        this.clave = estado.editor && !estado.demo ? clave : '';
      })
    );
  }

  salir() {
    this.clave = '';
    this.editor.set(false);
  }

  autorizacion() {
    return this.clave ? 'Bearer ' + this.clave : '';
  }
}

// La clave solo vive en memoria y solo se envía al escribir en nuestra API.
export const accesoInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API + '/') || req.method === 'GET') return next(req);
  const acceso = inject(Acceso);
  const valor = acceso.autorizacion();
  if (!valor) return next(req);
  return next(req.clone({ setHeaders: { Authorization: valor } })).pipe(
    tap({ error: err => { if (err.status === 401) acceso.salir(); } })
  );
};
