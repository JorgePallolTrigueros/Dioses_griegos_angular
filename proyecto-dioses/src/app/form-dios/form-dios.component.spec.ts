import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from '../services/acceso';
import { ModalService } from '../services/modal.service';
import { FormDiosComponent } from './form-dios.component';

describe('Formulario de divinidad', () => {
  function abrir(diosId?: number) {
    const alGuardar = vi.fn();
    const modal = TestBed.inject(ModalService);
    modal.abrirModal('form-dios', 'Ficha', { diosId, alGuardar });
    const fixture = TestBed.createComponent(FormDiosComponent);
    fixture.detectChanges();
    return { ficha: fixture.componentInstance, http: TestBed.inject(HttpTestingController), alGuardar };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('solo permite crear fichas con nombre y un identificador de mitología válido u omitido', () => {
    const { ficha, http, alGuardar } = abrir();
    ficha.dios.Name = '   ';
    ficha.guardar();
    ficha.dios.Name = ' Hera ';
    ficha.dios.Id_mitologia = -2;
    ficha.guardar();
    http.expectNone(() => true);
    ficha.dios.Id_mitologia = null;
    ficha.guardar();
    const alta = http.expectOne({ method: 'POST', url: API + '/dios' });
    expect(alta.request.body.Name).toBe('Hera');
    alta.flush({ Id: 2, Name: 'Hera' });
    expect(alGuardar).toHaveBeenCalledOnce();
  });

  it('edita el registro seleccionado sin incluir el identificador en el cuerpo', () => {
    const { ficha, http, alGuardar } = abrir(7);
    const url = API + '/dios/7';
    http.expectOne({ method: 'GET', url }).flush({ Id: 7, Name: 'Zeus', Simbolo: 'Rayo' });
    expect(ficha.dios.Name).toBe('Zeus');
    ficha.dios.Name = ' Zeus Olímpico ';
    ficha.guardar();
    const cambio = http.expectOne({ method: 'PUT', url });
    expect(cambio.request.body).toEqual({ Name: 'Zeus Olímpico', Simbolo: 'Rayo' });
    cambio.flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(ficha.error).toContain('Acceso');
    expect(alGuardar).not.toHaveBeenCalled();
  });
});
