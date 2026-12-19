import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Acceso, API } from '../services/acceso';
import { DiosComponent } from './dios.component';

describe('DiosComponent', () => {
  const batalla = { BatallaId: 5, Nombre: 'Troya' };
  let http: HttpTestingController;
  let ficha: DiosComponent;

  beforeEach(() => {
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(Acceso).editor.set(true);
    ficha = TestBed.createComponent(DiosComponent).componentInstance;
    ficha.diosId = '7';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  it('rechaza identificadores inválidos antes de solicitar los datos', () => {
    ficha.diosId = '0';
    ficha.cargarFicha();
    expect(ficha.error).toBeTruthy();
    http.expectNone(() => true);
  });

  it('mantiene la asociación si se cancela la confirmación', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    ficha.desvincular(batalla);
    expect(confirmar).toHaveBeenCalledOnce();
    http.expectNone(() => true);
  });

  it('desvincula una sola vez sin borrar la batalla del catálogo y recarga la sección', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    ficha.desvincular(batalla);
    ficha.desvincular(batalla);
    http.expectOne({ method: 'DELETE', url: API + '/diosbatallas/7/5' })
      .flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne({ method: 'GET', url: API + '/batallas/dios/7' }).flush([]);
    expect(ficha.batallas).toEqual([]);
  });
});
