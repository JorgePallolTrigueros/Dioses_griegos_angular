import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from '../services/acceso';
import { ModalService } from '../services/modal.service';
import { FormBatallaComponent } from './form-batalla.component';

describe('Formulario de batalla', () => {
  function abrir(batallaId?: number) {
    const alGuardar = vi.fn();
    const modal = TestBed.inject(ModalService);
    modal.abrirModal('form-batalla', 'Batalla', { batallaId, alGuardar });
    const fixture = TestBed.createComponent(FormBatallaComponent);
    fixture.detectChanges();
    return { formulario: fixture.componentInstance, http: TestBed.inject(HttpTestingController), alGuardar };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('crea una batalla sin descargar toda la lista ni duplicar el envío', () => {
    const { formulario, http, alGuardar } = abrir();
    formulario.guardar();
    http.expectNone(() => true);

    formulario.batalla.Nombre = ' Troya ';
    formulario.guardar();
    formulario.guardar();
    const alta = http.expectOne({ method: 'POST', url: API + '/batallas' });
    expect(alta.request.body).toEqual({ Nombre: 'Troya' });
    alta.flush({ BatallaId: 7, Nombre: 'Troya' });
    expect(alGuardar).toHaveBeenCalledOnce();
  });

  it('no envía cambios si la batalla ha dejado de existir', () => {
    const { formulario, http, alGuardar } = abrir(7);
    http.expectOne({ method: 'GET', url: API + '/batallas/7' })
      .flush(null, { status: 404, statusText: 'Not Found' });
    formulario.batalla.Nombre = 'Maratón';
    formulario.guardar();
    expect(formulario.error).toBeTruthy();
    expect(alGuardar).not.toHaveBeenCalled();
  });
});
