import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorFicha } from '../dios/editor-ficha';
import { ModoTransporte } from '../Modelos/dios.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-form-modotransporte',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './form-modotransporte.component.html'
})
export class FormModoTransporteComponent extends EditorFicha<ModoTransporte> {
  medio = this.registro?.Medio ?? '';

  get valido(): boolean {
    return !!this.medio.trim();
  }

  guardar(): void {
    if (!this.valido) return;
    const datos = { Medio: this.medio.trim(), DiosId: this.diosId };
    this.enviar(this.registro
      ? this.api.updateModoTransporte({ ...datos, Modo_TransporteId: this.registro.Modo_TransporteId })
      : this.api.addModoTransporte(datos));
  }
}
