import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Acceso, accesoInterceptor, API } from './acceso';

describe('Acceso', () => {
  let acceso: Acceso;
  let cliente: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([accesoInterceptor])), provideHttpClientTesting()]
    });
    acceso = TestBed.inject(Acceso);
    cliente = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('solo adjunta la clave de edición a escrituras de la API propia', () => {
    acceso.comprobar('prueba').subscribe();
    const consulta = http.expectOne({ method: 'GET', url: API + '/acceso' });
    expect(consulta.request.headers.get('Authorization')).toBe('Bearer prueba');
    consulta.flush({ demo: false, editor: true });

    cliente.get(API + '/dios').subscribe();
    const lectura = http.expectOne(API + '/dios');
    expect(lectura.request.headers.has('Authorization')).toBe(false);
    lectura.flush([]);

    cliente.post('https://tercero.example/v1/dios', {}).subscribe();
    const externa = http.expectOne('https://tercero.example/v1/dios');
    expect(externa.request.headers.has('Authorization')).toBe(false);
    externa.flush(null);

    cliente.post(API + '/dios', {}).subscribe({ error: () => {} });
    const escritura = http.expectOne({ method: 'POST', url: API + '/dios' });
    expect(escritura.request.headers.get('Authorization')).toBe('Bearer prueba');
    escritura.flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(acceso.editor()).toBe(false);
    expect(acceso.autorizacion()).toBe('');
  });

  it('en la demostración permite editar sin guardar la clave introducida', () => {
    acceso.comprobar('prueba').subscribe();
    http.expectOne(API + '/acceso').flush({ demo: true, editor: true });
    expect(acceso.demo()).toBe(true);
    expect(acceso.editor()).toBe(true);
    expect(acceso.autorizacion()).toBe('');
  });
});
