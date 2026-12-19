import { muestra } from './services/demo-portfolio';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component, ViewChild, ElementRef, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ModalService } from './services/modal.service';
import { Acceso } from './services/acceso';
import { FormDiosComponent } from './form-dios/form-dios.component';
import { FormMitosComponent } from './form-mitos/form-mitos.component';
import { FormActualmenteComponent } from './form-actualmente/form-actualmente.component';
import { FormBibliografiaComponent } from './form-bibliografia/form-bibliografia.component';
import { FormModoTransporteComponent } from './form-modotransporte/form-modotransporte.component';
import { FormBatallaComponent } from './form-batalla/form-batalla.component';
import { AsociarBatallaComponent } from './asociar-batalla/asociar-batalla.component';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormDiosComponent, FormMitosComponent,
    FormActualmenteComponent, FormBibliografiaComponent, FormModoTransporteComponent,
    FormBatallaComponent, AsociarBatallaComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  @ViewChild('modalContainer') modalContainer!: ElementRef<HTMLDialogElement>;
  @ViewChild(AsociarBatallaComponent) asociacion?: AsociarBatallaComponent;
  modalTitulo = '';
  modalComponente = '';
  title = 'proyecto-dioses';
  readonly portfolio = !!muestra;
  acceso = inject(Acceso);
  errorAcceso = '';

  constructor(private modalService: ModalService) {
    this.modalService.setModalCallback((componente, titulo) => this.abrirModal(componente, titulo));
    this.modalService.setCloseModalCallback(() => this.cerrarModal());
  }

  ngOnInit() {
    this.acceso.comprobar().subscribe({ error: () => this.errorAcceso = 'No se pudo conectar con la API.' });
  }

  abrirModal(componente: string, titulo: string) {
    this.modalTitulo = titulo;
    this.modalComponente = componente;
    this.modalContainer.nativeElement.showModal();
  }

  identificar(clave: HTMLInputElement) {
    this.errorAcceso = '';
    this.acceso.comprobar(clave.value).subscribe({
      next: ({ editor }) => {
        if (editor) this.cerrarModal();
        else this.errorAcceso = 'La clave no es válida o la edición está desactivada.';
      },
      error: () => this.errorAcceso = 'No se pudo conectar con la API.'
    });
    clave.value = '';
  }

  cerrarAlPulsarFondo(event: MouseEvent): void {
    if (event.target === this.modalContainer.nativeElement) this.cerrarModal();
  }

  cerrarModal() { if (this.asociacion?.estado !== 'guardando') this.modalContainer.nativeElement.close(); }

  antesDeCerrar(event: Event) {
    if (this.asociacion?.estado === 'guardando') event.preventDefault();
  }

  limpiarModal() {
    this.modalService.limpiarDatos();
    this.modalComponente = '';
    this.errorAcceso = '';
  }
}
