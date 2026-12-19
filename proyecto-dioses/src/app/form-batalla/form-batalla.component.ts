import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorCatalogo } from '../form-dios/editor-catalogo';

@Component({
  selector: 'app-form-batalla',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule],
  templateUrl: './form-batalla.component.html',
  styleUrl: './form-batalla.component.css'
})
export class FormBatallaComponent extends EditorCatalogo implements OnInit {
  protected readonly listado = '/batalla-list';
  batalla = { Nombre: '' };

  ngOnInit(): void {
    this.cargar('batallaId', id => this.api.getBatallaById(id), dato => this.batalla.Nombre = dato.Nombre);
  }

  guardar(): void {
    const Nombre = this.batalla.Nombre.trim();
    if (this.estado !== 'listo' || !Nombre) return;
    this.enviar(this.id
      ? this.api.updateBatalla({ BatallaId: this.id, Nombre })
      : this.api.addBatalla({ Nombre }));
  }
}
