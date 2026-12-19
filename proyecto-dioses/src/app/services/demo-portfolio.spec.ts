import { provideHttpClient, HttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API } from './acceso';
import { demoPortfolio } from './demo-portfolio';

it('mantiene la edición de la demo aislada y elimina solo los vínculos de la ficha borrada', async () => {
  const datos = {
    dios: [{ Id: 2, Name: 'Atenea' }], batallas: [{ BatallaId: 3, Nombre: 'Troya' }],
    diosbatallas: [{ DiosId: 1, BatallaId: 3 }], mito: [], bibliografias: [], actualentes: [], modo_transporte: []
  };
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors([demoPortfolio(datos)]))]
  });
  const http = TestBed.inject(HttpClient);
  const enviar = (metodo: string, ruta: string, body?: object) =>
    firstValueFrom(http.request(metodo, API + ruta, { body }));
  const fichas = await enviar('GET', '/dios') as typeof datos.dios;
  fichas[0].Name = 'Cambio sin guardar';
  expect(datos.dios[0].Name).toBe('Atenea');
  await enviar('PUT', '/diosbatallas/2', { BatallasIds: [3] });
  expect(await enviar('GET', '/batallas/dios/2')).toEqual(datos.batallas);
  await enviar('POST', '/mito', { DiosId: 2, Historia: 'El olivo' });
  expect(await enviar('GET', '/mitos/dios/2')).toHaveLength(1);
  await enviar('DELETE', '/dios/2');
  expect(datos.diosbatallas).toEqual([{ DiosId: 1, BatallaId: 3 }]);
  expect(datos.mito).toHaveLength(0);
  await expect(enviar('GET', '/usuarios')).rejects.toMatchObject({ status: 404 });
});
