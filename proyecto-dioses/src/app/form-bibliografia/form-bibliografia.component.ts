import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorFicha } from '../dios/editor-ficha';
import { Bibliografia } from '../Modelos/dios.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-form-bibliografia',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './form-bibliografia.component.html'
})
export class FormBibliografiaComponent extends EditorFicha<Bibliografia> {
  referencia = this.registro?.Referencia ?? '';

  get valido(): boolean {
    return !!this.referencia.trim();
  }

  guardar(): void {
    if (!this.valido) return;
    const datos = { Referencia: this.referencia.trim(), DiosId: this.diosId };
    this.enviar(this.registro
      ? this.api.updateBibliografia({ ...datos, BibliografiaId: this.registro.BibliografiaId })
      : this.api.addBibliografia(datos));
  }
}
