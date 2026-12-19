import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorFicha } from '../dios/editor-ficha';
import { Mito } from '../Modelos/dios.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-form-mitos',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './form-mitos.component.html'
})
export class FormMitosComponent extends EditorFicha<Mito> {
  historia = this.registro?.Historia ?? '';

  get valido(): boolean {
    return !!this.historia.trim();
  }

  guardar(): void {
    if (!this.valido) return;
    const datos = { Historia: this.historia.trim(), DiosId: this.diosId };
    this.enviar(this.registro
      ? this.api.updateMito({ ...datos, Id: this.registro.Id })
      : this.api.addMito(datos));
  }
}
