import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { Batalla, Dios } from '../Modelos/dios.model';
import { Acceso, API } from '../services/acceso';
import { DiosService } from '../services/dios.service';
import { ModalService } from '../services/modal.service';

@Component({
  selector: 'app-batalla-list',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink],
  templateUrl: './batalla-list.component.html',
  styleUrl: './batalla-list.component.css'
})
export class BatallaListComponent {
  private api = inject(DiosService);
  private http = inject(HttpClient);
  private modal = inject(ModalService);
  acceso = inject(Acceso);
  batallas: (Batalla & { participantes: Dios[] })[] = [];
  cargando = false;
  error = '';
  limite = 10;

  ngOnInit() { this.cargar(); }

  cargar() {
    this.cargando = true;
    this.error = '';
    forkJoin({
      batallas: this.api.getBatallas(),
      dioses: this.api.getDioses(),
      enlaces: this.http.get<{ DiosId: number; BatallaId: number }[]>(API + '/diosbatallas')
    }).subscribe({
      next: ({ batallas, dioses, enlaces }) => {
        const fichas = new Map(dioses.map(d => [d.Id, d]));
        const porBatalla = new Map<number, Dios[]>();
        for (const enlace of enlaces) {
          const dios = fichas.get(enlace.DiosId);
          if (!dios) continue;
          const grupo = porBatalla.get(enlace.BatallaId) ?? [];
          grupo.push(dios);
          porBatalla.set(enlace.BatallaId, grupo);
        }
        this.batallas = batallas.map(b => ({ ...b, participantes: porBatalla.get(b.BatallaId) ?? [] }));
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudieron cargar las batallas.';
        this.cargando = false;
      }
    });
  }

  editar(batallaId?: number) {
    this.modal.abrirModal('form-batalla', batallaId ? 'Editar batalla' : 'Añadir batalla', {
      batallaId, alGuardar: () => this.cargar()
    });
  }

  eliminar(batalla: Batalla) {
    if (!confirm('¿Eliminar «' + batalla.Nombre + '» del catálogo y de todas las fichas?')) return;
    this.api.deleteBatalla(batalla.BatallaId).subscribe({
      next: () => this.cargar(),
      error: () => this.error = 'No se pudo eliminar la batalla. Revisa sus vínculos.'
    });
  }
}
