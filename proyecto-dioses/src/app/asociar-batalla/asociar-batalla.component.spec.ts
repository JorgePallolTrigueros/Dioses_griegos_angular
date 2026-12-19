import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DiosComponent } from '../dios/dios.component';
import { Acceso, API } from '../services/acceso';
import { ModalService } from '../services/modal.service';
import { AsociarBatallaComponent } from './asociar-batalla.component';

describe('AsociarBatallaComponent', () => {
  const batallas = [{ BatallaId: 5, Nombre: 'Troya' }, { BatallaId: 8, Nombre: 'Maratón' }];
  let http: HttpTestingController;
  let ficha: DiosComponent;
  let fixture: ComponentFixture<AsociarBatallaComponent>;
  let cerrar: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    http = TestBed.inject(HttpTestingController);
    cerrar = vi.spyOn(TestBed.inject(ModalService), 'cerrarModal');
    TestBed.inject(Acceso).editor.set(true);
    ficha = TestBed.createComponent(DiosComponent).componentInstance;
    ficha.diosId = '7';
    ficha.asociarBatalla();
    fixture = TestBed.createComponent(AsociarBatallaComponent);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('precarga la selección del dios y actualiza la ficha solo tras guardar', async () => {
    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    http.expectOne({ method: 'GET', url: API + '/batallas' }).flush(batallas);
    expect(boton.disabled).toBe(true);
    http.expectOne({ method: 'GET', url: API + '/batallas/dios/7' }).flush([batallas[1]]);
    fixture.detectChanges();
    await fixture.whenStable();

    const casillas: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    expect(casillas[0].checked).toBe(false);
    expect(casillas[1].checked).toBe(true);
    casillas[0].click();
    casillas[1].click();
    boton.click();
    boton.click();
    const peticion = http.expectOne({ method: 'PUT', url: API + '/diosbatallas/7' });
    expect(peticion.request.body).toEqual({ BatallasIds: [5] });
    expect(cerrar).not.toHaveBeenCalled();
    http.expectNone(API + '/batallas/dios/7');

    peticion.flush(null, { status: 204, statusText: 'No Content' });
    expect(cerrar).toHaveBeenCalledTimes(1);
    http.expectOne(API + '/batallas/dios/7').flush([batallas[0]]);
    expect(ficha.batallas).toEqual([batallas[0]]);
  });

  it('no envía una lista vacía si falla la lectura de las asociaciones', () => {
    http.expectOne(API + '/batallas').flush(batallas);
    http.expectOne(API + '/batallas/dios/7').flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    fixture.componentInstance.guardarSeleccion();
    http.expectNone(API + '/diosbatallas/7');
  });

  it('permite desmarcar todas las batallas y reintentar si falla el guardado', () => {
    http.expectOne(API + '/batallas').flush(batallas);
    http.expectOne(API + '/batallas/dios/7').flush([batallas[0]]);
    const formulario = fixture.componentInstance;
    formulario.batallas[0].seleccionada = false;
    formulario.guardarSeleccion();
    const peticion = http.expectOne(API + '/diosbatallas/7');
    expect(peticion.request.body).toEqual({ BatallasIds: [] });
    peticion.flush(null, { status: 500, statusText: 'Error' });
    expect(cerrar).not.toHaveBeenCalled();
    expect(formulario.error).toBeTruthy();

    formulario.guardarSeleccion();
    http.expectOne(API + '/diosbatallas/7').flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne(API + '/batallas/dios/7').flush([]);
    expect(cerrar).toHaveBeenCalledTimes(1);
  });
});
