import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorFicha } from '../dios/editor-ficha';
import { Actualente } from '../Modelos/dios.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-form-actualmente',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './form-actualmente.component.html'
})
export class FormActualmenteComponent extends EditorFicha<Actualente> {
  estado = this.registro?.Estado ?? '';
  informacion = this.registro?.Informacion ?? '';

  get valido(): boolean {
    return this.estado.trim().length >= 3 && !!this.informacion.trim() && this.informacion.length <= 500;
  }

  guardar(): void {
    if (!this.valido) return;
    const datos = { Estado: this.estado.trim(), Informacion: this.informacion.trim(), DiosId: this.diosId };
    this.enviar(this.registro
      ? this.api.updateActualente({ ...datos, ActualenteId: this.registro.ActualenteId })
      : this.api.addActualente(datos));
  }
}
