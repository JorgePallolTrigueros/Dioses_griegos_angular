import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API } from '../services/acceso';
import { BatallaListComponent } from './batalla-list.component';

describe('Catálogo de batallas', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('agrupa por batalla y muestra solo los participantes con ficha', () => {
    const fixture = TestBed.createComponent(BatallaListComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(API + '/batallas').flush([
      { BatallaId: 7, Nombre: 'Troya' }, { BatallaId: 8, Nombre: 'Maratón' }
    ]);
    http.expectOne(API + '/dios').flush([{ Id: 2, Name: 'Atenea' }, { Id: 4, Name: 'Ares' }]);
    http.expectOne(API + '/diosbatallas').flush([
      { DiosId: 4, BatallaId: 7 }, { DiosId: 2, BatallaId: 7 }, { DiosId: 9, BatallaId: 8 }
    ]);
    fixture.detectChanges();

    const filas: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('article');
    expect(filas).toHaveLength(2);
    expect(filas[0].querySelectorAll('a')).toHaveLength(2);
    expect(filas[0].textContent).toContain('Atenea');
    expect(filas[0].textContent).toContain('Ares');
    expect(filas[1].textContent).toContain('Sin participantes');
    expect(filas[1].querySelector('a')).toBeNull();
  });

  it('avisa cuando no se pueden cargar las asociaciones', () => {
    const fixture = TestBed.createComponent(BatallaListComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(API + '/batallas').flush([]);
    http.expectOne(API + '/dios').flush([]);
    http.expectOne(API + '/diosbatallas').flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    expect(fixture.nativeElement.textContent).not.toContain('Aún no hay batallas.');
  });
});
