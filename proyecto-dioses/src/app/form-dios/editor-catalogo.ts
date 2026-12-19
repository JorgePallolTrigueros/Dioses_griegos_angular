import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, EMPTY, map, Observable, of, switchMap } from 'rxjs';
import { DiosService } from '../services/dios.service';
import { ModalService } from '../services/modal.service';

interface DatosModal {
  diosId?: number;
  batallaId?: number;
  alGuardar: () => void;
}

// Los dos formularios del catálogo se abren en un modal o desde una URL.
export abstract class EditorCatalogo {
  protected readonly api = inject(DiosService);
  private readonly modal = inject(ModalService);
  private readonly datos: DatosModal | null = this.modal.obtenerDatos();
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected abstract readonly listado: string;

  readonly enModal = !!this.datos;
  id = 0;
  estado: 'cargando' | 'listo' | 'guardando' | 'error' = 'cargando';
  error = '';

  protected cargar<T>(clave: 'diosId' | 'batallaId', leer: (id: number) => Observable<T>, mostrar: (dato: T) => void): void {
    const ids: Observable<string | number | null | undefined> = this.datos
      ? of(this.datos[clave])
      : this.route.paramMap.pipe(map(params => params.get('id')));
    ids.pipe(
      switchMap(valor => {
        this.error = '';
        if (valor == null) {
          this.id = 0;
          this.estado = 'listo';
          return EMPTY;
        }

        this.id = Number(valor);
        if (!/^[1-9]\d*$/.test(String(valor)) || !Number.isSafeInteger(this.id)) {
          this.estado = 'error';
          this.error = 'El identificador no es válido.';
          return EMPTY;
        }

        this.estado = 'cargando';
        return leer(this.id).pipe(catchError(err => {
          this.estado = 'error';
          this.error = err.status === 404 ? 'El registro ya no existe.' : 'No se pudo cargar el registro.';
          return EMPTY;
        }));
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(dato => {
      mostrar(dato);
      this.estado = 'listo';
    });
  }

  protected enviar(peticion: Observable<unknown>): void {
    if (this.estado !== 'listo') return;
    this.estado = 'guardando';
    this.error = '';
    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.datos?.alGuardar();
        this.salir();
      },
      error: err => {
        this.estado = 'listo';
        if (err.status === 401) this.error = 'Activa la edición desde «Acceso» para guardar.';
        else if (err.status === 409) this.error = 'Ya existe un registro con ese nombre.';
        else this.error = 'No se pudieron guardar los cambios. Vuelve a intentarlo.';
      }
    });
  }

  cancelar(): void {
    if (this.estado !== 'guardando') this.salir();
  }

  private salir(): void {
    if (this.enModal) this.modal.cerrarModal();
    else this.router.navigate([this.listado]);
  }
}
