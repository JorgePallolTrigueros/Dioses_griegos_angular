import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Dios } from '../Modelos/dios.model';
import { EditorCatalogo } from './editor-catalogo';

@Component({
  selector: 'app-form-dios',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule],
  templateUrl: './form-dios.component.html',
  styleUrl: './form-dios.component.css'
})
export class FormDiosComponent extends EditorCatalogo implements OnInit {
  protected readonly listado = '/lista-dios';
  readonly campos = [
    { clave: 'Origen', titulo: 'Origen' },
    { clave: 'Simbolo', titulo: 'Símbolo' },
    { clave: 'Poderes', titulo: 'Poderes' },
    { clave: 'Genero', titulo: 'Género' },
    { clave: 'Clase', titulo: 'Clase' },
    { clave: 'Mitologia', titulo: 'Mitología' }
  ] as const;

  dios: Omit<Dios, 'Id'> = {
    Name: '', Origen: null, Descripcion: null, Simbolo: null, Poderes: null,
    Genero: null, Clase: null, Mitologia: null, Fotografia: null, Id_mitologia: null
  };

  ngOnInit(): void {
    this.cargar('diosId', id => this.api.getDiosById(id), ({ Id, ...datos }) => this.dios = datos);
  }

  get mitologiaValida(): boolean {
    const id = this.dios.Id_mitologia;
    return id == null || (Number.isSafeInteger(id) && id > 0);
  }

  guardar(): void {
    const Name = this.dios.Name.trim();
    if (this.estado !== 'listo' || !Name || !this.mitologiaValida) return;
    const datos = { ...this.dios, Name };
    this.enviar(this.id ? this.api.updateDios(this.id, datos) : this.api.addDios(datos));
  }
}
