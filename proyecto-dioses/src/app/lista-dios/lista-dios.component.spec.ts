import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Acceso, API } from '../services/acceso';
import { ListaDiosComponent } from './lista-dios.component';

describe('Catálogo de divinidades', () => {
  const atenea = {
    Id: 1, Name: 'Atenea', Mitologia: 'Griega', Clase: 'Olímpica',
    Descripcion: 'Protectora de Atenas', Poderes: 'Sabiduría', Simbolo: 'Búho'
  };
  const poseidon = { Id: 2, Name: 'Poseidón', Mitologia: 'Griega', Clase: 'Olímpica' };
  const atlas = { Id: 3, Name: 'Atlas', Mitologia: 'Griega', Clase: 'Titán' };

  function cargar(datos: object[]) {
    const fixture = TestBed.createComponent(ListaDiosComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne({ method: 'GET', url: API + '/dios' }).flush(datos);
    fixture.detectChanges();
    return { fixture, lista: fixture.componentInstance, vista: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('combina el buscador y las categorías sin duplicar mitologías o clases', () => {
    const { lista, fixture, vista } = cargar([atenea, poseidon, atlas]);
    expect(lista.categorias).toEqual(['Griega', 'Olímpica', 'Titán']);
    const categoria = vista.querySelector('select')!;
    categoria.value = 'Titán';
    categoria.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(lista.resultados).toEqual([atlas]);
    const buscador = vista.querySelector<HTMLInputElement>('input[type=search]')!;
    buscador.value = 'Atenea';
    buscador.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(vista.querySelectorAll('article')).toHaveLength(0);
    expect(vista.textContent).toContain('Limpiar filtros');
  });

  it.each([
    [' POSEIDON ', poseidon], ['protectora', atenea], ['Buho', atenea], ['SABIDURIA', atenea]
  ] as const)('busca «%s» en nombre, descripción, símbolo o poder', (texto, resultado) => {
    const { lista } = cargar([atenea, poseidon]);
    lista.busqueda = texto;
    lista.filtrar();
    expect(lista.resultados).toEqual([resultado]);
  });

  it('muestra doce fichas al empezar y al cambiar los filtros', () => {
    const datos = Array.from({ length: 14 }, (_, Id) => ({ ...atenea, Id: Id + 1 }));
    const { lista, fixture, vista } = cargar(datos);
    expect(vista.querySelectorAll('article')).toHaveLength(12);
    vista.querySelector<HTMLButtonElement>('#panteon > button')!.click();
    fixture.detectChanges();
    expect(vista.querySelectorAll('article')).toHaveLength(14);
    lista.categoria = 'Griega';
    lista.filtrar();
    fixture.detectChanges();
    expect(vista.querySelectorAll('article')).toHaveLength(12);
  });

  it('oculta las acciones de edición mientras no haya acceso de editor', () => {
    const { fixture, vista } = cargar([atenea]);
    expect(vista.textContent).not.toContain('Eliminar');
    TestBed.inject(Acceso).editor.set(true);
    fixture.detectChanges();
    expect(vista.textContent).toContain('Eliminar');
  });
});
