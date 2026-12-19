import { DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { DiosService } from '../services/dios.service';
import { ModalService } from '../services/modal.service';

interface DatosEditor<T> {
  diosId: number;
  registro?: T;
  alGuardar: () => void;
}

export abstract class EditorFicha<T> {
  private readonly modal = inject(ModalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly datos: DatosEditor<T> | null = this.modal.obtenerDatos();
  protected readonly api = inject(DiosService);
  protected readonly registro = this.datos?.registro;
  protected readonly diosId = this.datos?.diosId ?? 0;
  guardando = false;
  error = '';

  cancelar(): void {
    if (!this.guardando) this.modal.cerrarModal();
  }

  protected enviar(peticion: Observable<unknown>): void {
    if (this.guardando) return;
    if (!Number.isSafeInteger(this.diosId) || this.diosId < 1) {
      this.error = 'Abre el formulario desde la ficha de una divinidad.';
      return;
    }

    this.error = '';
    this.guardando = true;
    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.datos?.alGuardar();
        this.modal.cerrarModal();
      },
      error: () => {
        this.guardando = false;
        this.error = 'No se pudieron guardar los cambios. Vuelve a intentarlo.';
      }
    });
  }
}
