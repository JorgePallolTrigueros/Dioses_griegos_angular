import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { API } from './services/acceso';
import { ModalService } from './services/modal.service';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  function iniciar() {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne({ method: 'GET', url: API + '/acceso' }).flush({ demo: true, editor: true });
    fixture.detectChanges();
    Object.defineProperty(app.modalContainer.nativeElement, 'showModal', { value: vi.fn() });
    return { fixture, app, http };
  }

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.inject(HttpTestingController).verify();
  });

  it('carga la aplicación y señala que los datos son de demostración', () => {
    const { app, fixture } = iniciar();
    expect(app.title).toBe('proyecto-dioses');
    expect(fixture.nativeElement.textContent).toContain('Demo local');
  });

  it('limpia la clave del formulario incluso si se deniega el acceso', () => {
    const { app, http } = iniciar();
    const entrada = document.createElement('input');
    entrada.value = 'prueba';
    app.identificar(entrada);
    expect(entrada.value).toBe('');
    http.expectOne(API + '/acceso').flush({ demo: false, editor: false });
    expect(app.errorAcceso).toBeTruthy();
    expect(app.acceso.editor()).toBe(false);
  });

  it('evita que Escape interrumpa el guardado y cierra al recibir la confirmación', () => {
    const { app, fixture, http } = iniciar();
    const modal = TestBed.inject(ModalService);
    const dialogo = app.modalContainer.nativeElement;
    const cerrar = vi.fn();
    Object.defineProperty(dialogo, 'close', { value: cerrar });
    const alGuardar = vi.fn();
    modal.abrirModal('asociar-batalla', 'Asociar batallas', { diosId: 7, alGuardar });
    fixture.detectChanges();
    http.expectOne(API + '/batallas').flush([{ BatallaId: 1, Nombre: 'Troya' }]);
    http.expectOne(API + '/batallas/dios/7').flush([]);
    app.asociacion!.guardarSeleccion();
    const cancelar = new Event('cancel', { cancelable: true });
    dialogo.dispatchEvent(cancelar);
    expect(cancelar.defaultPrevented).toBe(true);
    app.cerrarModal();
    expect(cerrar).not.toHaveBeenCalled();
    http.expectOne(API + '/diosbatallas/7').flush(null, { status: 204, statusText: 'No Content' });
    expect(alGuardar).toHaveBeenCalledOnce();
    expect(cerrar).toHaveBeenCalledOnce();
  });

  it('descarta el formulario al cerrar el diálogo y carga el siguiente dios', () => {
    const { app, fixture, http } = iniciar();
    const modal = TestBed.inject(ModalService);
    const api = API + '/batallas';
    modal.abrirModal('asociar-batalla', 'Asociar batallas', { diosId: 7 });
    fixture.detectChanges();
    http.expectOne(api).flush([]);
    const pendientes = http.expectOne(api + '/dios/7');
    app.modalContainer.nativeElement.dispatchEvent(new Event('close'));
    fixture.detectChanges();
    expect(pendientes.cancelled).toBe(true);
    expect(modal.obtenerDatos()).toBeNull();

    modal.abrirModal('asociar-batalla', 'Asociar batallas', { diosId: 9 });
    fixture.detectChanges();
    http.expectOne(api).flush([]);
    http.expectOne(api + '/dios/9').flush([]);
  });

  it('permite marcar una batalla dentro del diálogo y envía el identificador elegido', async () => {
    const { app, fixture, http } = iniciar();
    const dialogo = app.modalContainer.nativeElement;
    Object.defineProperty(dialogo, 'close', { value: vi.fn() });
    TestBed.inject(ModalService).abrirModal('asociar-batalla', 'Asociar batallas', { diosId: 7, alGuardar: vi.fn() });
    fixture.detectChanges();
    http.expectOne(API + '/batallas').flush([{ BatallaId: 3, Nombre: 'Troya' }]);
    http.expectOne(API + '/batallas/dios/7').flush([]);
    fixture.detectChanges();
    await fixture.whenStable();
    const casilla = dialogo.querySelector<HTMLInputElement>('input[type=checkbox]')!;
    casilla.click();
    expect(casilla.checked).toBe(true);
    dialogo.querySelector<HTMLButtonElement>('.btn-gold')!.click();
    const req = http.expectOne({ method: 'PUT', url: API + '/diosbatallas/7' });
    expect(req.request.body).toEqual({ BatallasIds: [3] });
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
