import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormActualmenteComponent } from '../form-actualmente/form-actualmente.component';
import { FormBibliografiaComponent } from '../form-bibliografia/form-bibliografia.component';
import { FormMitosComponent } from '../form-mitos/form-mitos.component';
import { FormModoTransporteComponent } from '../form-modotransporte/form-modotransporte.component';
import { API } from '../services/acceso';
import { ModalService } from '../services/modal.service';

const formularios = [
  { componente: FormMitosComponent, ruta: 'mito', clave: 'Id', campos: { Historia: 'La Titanomaquia' } },
  { componente: FormBibliografiaComponent, ruta: 'bibliografias', clave: 'BibliografiaId', campos: { Referencia: 'Hesíodo' } },
  { componente: FormModoTransporteComponent, ruta: 'modo_transporte', clave: 'Modo_TransporteId', campos: { Medio: 'Carro' } },
  { componente: FormActualmenteComponent, ruta: 'actualentes', clave: 'ActualenteId',
    campos: { Estado: 'Presente', Informacion: 'Museo de Atenas' } }
];

describe.each(formularios)('Edición de $ruta', ({ componente, ruta, clave, campos }) => {
  const url = API + '/' + ruta;
  const datos = { ...campos, DiosId: 7 };

  function abrir(registro?: object) {
    const modal = TestBed.inject(ModalService);
    const cerrar = vi.spyOn(modal, 'cerrarModal');
    const alGuardar = vi.fn();
    modal.abrirModal('form', 'Editar', { diosId: 7, registro, alGuardar });
    const fixture = TestBed.createComponent<InstanceType<typeof componente>>(componente);
    fixture.detectChanges();
    return { editor: fixture.componentInstance, http: TestBed.inject(HttpTestingController), alGuardar, cerrar };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('rechaza campos vacíos y crea una sola vez para el dios seleccionado', () => {
    const { editor, http, alGuardar, cerrar } = abrir();
    editor.guardar();
    http.expectNone(url);
    for (const [campo, valor] of Object.entries(campos)) {
      Object.assign(editor, { [campo.toLowerCase()]: '  ' + valor + '  ' });
    }
    editor.guardar();
    editor.guardar();
    const peticion = http.expectOne({ method: 'POST', url });
    expect(peticion.request.body).toEqual(datos);
    expect(alGuardar).not.toHaveBeenCalled();
    peticion.flush(datos);
    expect(alGuardar).toHaveBeenCalledTimes(1);
    expect(cerrar).toHaveBeenCalledTimes(1);
  });

  it('precarga el registro, conserva su ID y permite reintentar un cambio fallido', () => {
    const registro = { ...datos, [clave]: 12 };
    const { editor, http, alGuardar, cerrar } = abrir(registro);
    editor.guardar();
    const destino = { method: 'PUT', url: url + '/12' };
    const peticion = http.expectOne(destino);
    expect(peticion.request.body).toEqual(registro);
    peticion.flush(null, { status: 500, statusText: 'Error' });
    expect(editor.error).toBeTruthy();
    expect(cerrar).not.toHaveBeenCalled();
    expect(alGuardar).not.toHaveBeenCalled();

    editor.guardar();
    http.expectOne(destino).flush(registro);
    expect(alGuardar).toHaveBeenCalledTimes(1);
    expect(cerrar).toHaveBeenCalledTimes(1);
  });
});
