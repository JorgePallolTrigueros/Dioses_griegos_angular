import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Dios } from '../Modelos/dios.model';
import { DiosService } from '../services/dios.service';
import { ModalService } from '../services/modal.service';
import { Acceso } from '../services/acceso';

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

@Component({
  selector: 'app-lista-dios',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, RouterLink],
  templateUrl: './lista-dios.component.html',
  styleUrl: './lista-dios.component.css'
})
export class ListaDiosComponent {
  private api = inject(DiosService);
  private modal = inject(ModalService);
  acceso = inject(Acceso);
  dioses: Dios[] = [];
  resultados: Dios[] = [];
  categorias: string[] = [];
  busqueda = '';
  categoria = '';
  limite = 12;
  cargando = false;
  error = '';

  ngOnInit() { this.cargar(); }

  cargar() {
    this.cargando = true;
    this.error = '';
    this.api.getDioses().subscribe({
      next: datos => {
        this.dioses = datos;
        this.categorias = [...new Set(datos.flatMap(d => [d.Mitologia, d.Clase]).filter((s): s is string => !!s))].sort();
        if (!this.categorias.includes(this.categoria)) this.categoria = '';
        this.filtrar();
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.error = 'No se pudo cargar el catálogo. Comprueba que la API está en marcha.';
      }
    });
  }

  filtrar() {
    this.limite = 12;
    const texto = normalizar(this.busqueda);
    this.resultados = this.dioses.filter(d =>
      (!this.categoria || d.Mitologia === this.categoria || d.Clase === this.categoria) &&
      normalizar([d.Name, d.Descripcion, d.Simbolo, d.Poderes].join(' ')).includes(texto)
    );
  }

  editar(diosId?: number) {
    this.modal.abrirModal('form-dios', diosId ? 'Editar ficha' : 'Añadir divinidad', {
      diosId, alGuardar: () => { this.busqueda = this.categoria = ''; this.cargar(); }
    });
  }

  eliminar(dios: Dios) {
    if (!confirm('¿Eliminar la ficha de ' + dios.Name + ' y sus vínculos? Esta acción es permanente.')) return;
    this.api.deleteDios(dios.Id).subscribe({
      next: () => this.cargar(),
      error: () => this.error = 'No se ha podido eliminar la ficha. Revisa sus vínculos.'
    });
  }
}
