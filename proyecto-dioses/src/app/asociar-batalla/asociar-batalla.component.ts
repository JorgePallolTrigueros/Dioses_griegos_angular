import { ChangeDetectionStrategy } from '@angular/core';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { DiosService } from '../services/dios.service';
import { Batalla } from '../Modelos/dios.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ModalService } from '../services/modal.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-asociar-batalla',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './asociar-batalla.component.html',
  styleUrl: './asociar-batalla.component.css'
})
export class AsociarBatallaComponent implements OnInit {
  batallas: Batalla[] = [];
  estado: 'cargando' | 'listo' | 'guardando' | 'guardado' | 'error' = 'cargando';
  error = '';
  private readonly datos: { diosId: number; alGuardar: () => void };

  constructor(
    private diosService: DiosService,
    private modalService: ModalService,
    private destroyRef: DestroyRef
  ) {
    this.datos = this.modalService.obtenerDatos();
  }

  ngOnInit(): void {
    if (!Number.isSafeInteger(this.datos?.diosId) || this.datos.diosId <= 0) {
      this.estado = 'error';
      this.error = 'No se pudo identificar al dios.';
      return;
    }

    forkJoin({
      todas: this.diosService.getBatallas(),
      asociadas: this.diosService.getBatallasByDiosId(this.datos.diosId)
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ todas, asociadas }) => {
        const ids = new Set(asociadas.map(b => b.BatallaId));
        this.batallas = todas.map(b => ({ ...b, seleccionada: ids.has(b.BatallaId) }));
        this.estado = 'listo';
      },
      error: () => {
        this.estado = 'error';
        this.error = 'No se pudieron cargar las batallas. Cierra y vuelve a abrir el formulario.';
      }
    });
  }

  guardarSeleccion(): void {
    if (this.estado !== 'listo') return;

    const ids = this.batallas.filter(b => b.seleccionada).map(b => b.BatallaId);
    this.estado = 'guardando';
    this.error = '';
    this.diosService.guardarBatallasDeDios(this.datos.diosId, ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.estado = 'guardado';
          this.datos.alGuardar();
          this.modalService.cerrarModal();
        },
        error: () => {
          this.estado = 'listo';
          this.error = 'No se pudieron guardar las batallas. Vuelve a intentarlo.';
        }
      });
  }
}
