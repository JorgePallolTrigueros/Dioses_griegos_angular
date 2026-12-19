import { Acceso } from '../services/acceso';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, Observable, Subscription } from 'rxjs';
import { Batalla, Dios } from '../Modelos/dios.model';
import { DiosService } from '../services/dios.service';
import { ModalService } from '../services/modal.service';

interface Entrada {
  id?: number;
  titulo: string;
  texto?: string;
  registro: unknown;
}

interface Seccion {
  titulo: string;
  singular: string;
  formulario: string;
  consultar: (diosId: number) => Observable<Entrada[]>;
  eliminar: (id: number) => Observable<void>;
  entradas?: Entrada[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dios',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dios.component.html',
  styleUrl: './dios.component.css'
})
export class DiosComponent implements OnInit {
  readonly acceso = inject(Acceso);
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(DiosService);
  private readonly modal = inject(ModalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly lecturas = new Map<string, Subscription>();

  diosId = '';
  dios?: Dios;
  batallas?: Batalla[];
  sinRetrato = false;
  eliminando = false;
  aviso = '';
  error = '';
  fallos = new Set<string>();

  readonly secciones: Seccion[] = [
    {
      titulo: 'Mitos', singular: 'mito', formulario: 'form-mitos',
      consultar: id => this.api.getMitosByDiosId(id).pipe(map(filas =>
        filas.map(m => ({ id: m.Id, titulo: m.Historia, registro: m })))),
      eliminar: id => this.api.deleteMito(id)
    },
    {
      titulo: 'Bibliografía', singular: 'referencia', formulario: 'form-bibliografia',
      consultar: id => this.api.getBibliografiasByDiosId(id).pipe(map(filas =>
        filas.map(b => ({ id: b.BibliografiaId, titulo: b.Referencia, registro: b })))),
      eliminar: id => this.api.deleteBibliografia(id)
    },
    {
      titulo: 'Actualidad', singular: 'nota', formulario: 'form-actualmente',
      consultar: id => this.api.getActualentesByDiosId(id).pipe(map(filas =>
        filas.map(a => ({ id: a.ActualenteId, titulo: a.Estado, texto: a.Informacion, registro: a })))),
      eliminar: id => this.api.deleteActualente(id)
    },
    {
      titulo: 'Transporte', singular: 'medio de transporte', formulario: 'form-modotransporte',
      consultar: id => this.api.getModoTransporteByDiosId(id).pipe(map(filas =>
        filas.map(m => ({ id: m.Modo_TransporteId, titulo: m.Medio, registro: m })))),
      eliminar: id => this.api.deleteModoTransporte(id)
    }
  ];

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      for (const lectura of this.lecturas.values()) lectura.unsubscribe();
      this.fallos.clear();
      this.diosId = params.get('id') ?? '';
      this.dios = undefined;
      this.batallas = undefined;
      this.error = this.aviso = '';
      for (const seccion of this.secciones) seccion.entradas = undefined;
      this.cargarFicha();
    });
  }

  cargarFicha(): void {
    if (!/^[1-9]\d*$/.test(this.diosId) || !Number.isSafeInteger(Number(this.diosId))) {
      this.error = 'El identificador de esta ficha no es válido.';
      return;
    }
    this.cargarDios();
    this.cargarBatallas();
    for (const seccion of this.secciones) this.cargarSeccion(seccion);
  }

  private cargar<T>(clave: string, peticion: Observable<T>, mostrar: (datos: T) => void): void {
    this.lecturas.get(clave)?.unsubscribe();
    this.fallos.delete(clave);
    this.lecturas.set(clave, peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: mostrar,
      error: () => this.fallos.add(clave)
    }));
  }

  private cargarDios(): void {
    this.cargar('Ficha', this.api.getDiosById(Number(this.diosId)), dios => {
      this.dios = dios;
      this.sinRetrato = !dios.Fotografia;
    });
  }

  private cargarBatallas(): void {
    this.cargar('Batallas', this.api.getBatallasByDiosId(Number(this.diosId)), datos => this.batallas = datos);
  }

  private cargarSeccion(seccion: Seccion): void {
    this.cargar(seccion.titulo, seccion.consultar(Number(this.diosId)), datos => seccion.entradas = datos);
  }

  editarDios(): void {
    this.modal.abrirModal('form-dios', 'Editar ficha', {
      diosId: Number(this.diosId), alGuardar: () => this.cargarDios()
    });
  }

  editar(seccion: Seccion, entrada?: Entrada): void {
    const titulo = (entrada ? 'Editar ' : 'Añadir ') + seccion.singular;
    this.modal.abrirModal(seccion.formulario, titulo, {
      diosId: Number(this.diosId), registro: entrada?.registro, alGuardar: () => this.cargarSeccion(seccion)
    });
  }

  crearBatalla(): void {
    this.modal.abrirModal('form-batalla', 'Crear batalla en el catálogo', {
      alGuardar: () => {
        this.aviso = 'Batalla creada. Pulsa «Asociar» para incorporarla a esta ficha.';
        this.cargarBatallas();
      }
    });
  }

  asociarBatalla(): void {
    this.modal.abrirModal('asociar-batalla', 'Asociar batallas', {
      diosId: Number(this.diosId),
      alGuardar: () => {
        this.aviso = 'Batallas actualizadas.';
        this.cargarBatallas();
      }
    });
  }

  eliminar(seccion: Seccion, entrada: Entrada): void {
    if (!entrada.id) return;
    this.confirmar('¿Eliminar esta entrada de «' + seccion.titulo + '»?', seccion.eliminar(entrada.id),
      () => this.cargarSeccion(seccion));
  }

  desvincular(batalla: Batalla): void {
    const mensaje = '¿Desvincular «' + batalla.Nombre + '» de esta ficha? La batalla seguirá en el catálogo.';
    this.confirmar(mensaje, this.api.desvincularBatalla(Number(this.diosId), batalla.BatallaId),
      () => this.cargarBatallas());
  }

  private confirmar(mensaje: string, peticion: Observable<void>, recargar: () => void): void {
    if (this.eliminando || !window.confirm(mensaje)) return;
    this.error = this.aviso = '';
    this.eliminando = true;
    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.eliminando = false;
        recargar();
      },
      error: () => {
        this.eliminando = false;
        this.error = 'No se pudo completar la operación. Vuelve a intentarlo.';
      }
    });
  }
}
