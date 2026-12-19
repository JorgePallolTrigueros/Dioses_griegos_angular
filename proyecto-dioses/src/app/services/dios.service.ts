import { API } from './acceso';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Dios, Mito, ModoTransporte, Actualente, Batalla, Bibliografia, Categoria } from '../Modelos/dios.model';

interface CategoriaApi {
  id: number;
  nombre: string;
  definicion: string | null;
}

function leerCategoria(fila: CategoriaApi): Categoria {
  return { idCategoria: fila.id, Nombre: fila.nombre, definicion: fila.definicion ?? '' };
}

@Injectable({
  providedIn: 'root',
})
export class DiosService {
  private readonly baseUrl = API;

  constructor(private http: HttpClient) {}

  getCategoriaById(id: number): Observable<Categoria> {
    return this.http.get<CategoriaApi>(`${this.baseUrl}/categorias/${id}`).pipe(map(leerCategoria));
  }

  addCategoria(categoria: Categoria): Observable<Categoria> {
    return this.http.post<CategoriaApi>(`${this.baseUrl}/categorias`, categoria).pipe(map(leerCategoria));
  }

  updateCategoria(categoria: Categoria): Observable<Categoria> {
    return this.http.put<CategoriaApi>(`${this.baseUrl}/categorias/${categoria.idCategoria}`, categoria)
      .pipe(map(leerCategoria));
  }

  // DIOS
  getDioses(): Observable<Dios[]> {
    return this.http.get<Dios[]>(`${this.baseUrl}/dios`);
  }

  addDios(dios: Omit<Dios, 'Id'>): Observable<Dios> {
    return this.http.post<Dios>(`${this.baseUrl}/dios`, dios);
  }

  deleteDios(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/dios/${id}`);
  }

  // MITO
  getMitos(): Observable<Mito[]> {
    return this.http.get<Mito[]>(`${this.baseUrl}/mito`);
  }

  getMitoById(id: number): Observable<Mito> {
    return this.http.get<Mito>(`${this.baseUrl}/mito/${id}`);
  }

  addMito(mito: Omit<Mito, 'Id'>): Observable<Mito> {
    return this.http.post<Mito>(`${this.baseUrl}/mito`, mito);
  }

  updateMito(mito: Mito): Observable<Mito> {
    return this.http.put<Mito>(`${this.baseUrl}/mito/${mito.Id}`, mito);
  }

  deleteMito(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/mito/${id}`);
  }

  // MODO TRANSPORTE
  getModosTransporte(): Observable<ModoTransporte[]> {
    return this.http.get<ModoTransporte[]>(`${this.baseUrl}/modo_transporte`);
  }

  getModoTransporteById(id: number): Observable<ModoTransporte> {
    return this.http.get<ModoTransporte>(`${this.baseUrl}/modo_transporte/${id}`);
  }

  addModoTransporte(modo: Omit<ModoTransporte, 'Modo_TransporteId'>): Observable<ModoTransporte> {
    return this.http.post<ModoTransporte>(`${this.baseUrl}/modo_transporte`, modo);
  }

  deleteModoTransporte(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/modo_transporte/${id}`);
  }

  // BATALLAS
  getBatallas(): Observable<Batalla[]> {
    return this.http.get<Batalla[]>(`${this.baseUrl}/batallas`);
  }

  getBatallaById(id: number): Observable<Batalla> {
    return this.http.get<Batalla>(`${this.baseUrl}/batallas/${id}`);
  }

  addBatalla(batalla: Omit<Batalla, 'BatallaId'>): Observable<Batalla> {
    return this.http.post<Batalla>(`${this.baseUrl}/batallas`, batalla);
  }

  getDiosById(id: number): Observable<Dios> {
    return this.http.get<Dios>(`${this.baseUrl}/dios/${id}`);
  }

  updateDios(id: number, dios: Omit<Dios, 'Id'>): Observable<Dios> {
    return this.http.put<Dios>(`${this.baseUrl}/dios/${id}`, dios);
  }

  deleteBatalla(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/batallas/${id}`);
  }

  // BIBLIOGRAFÍAS
  getBibliografias(): Observable<Bibliografia[]> {
    return this.http.get<Bibliografia[]>(`${this.baseUrl}/bibliografias`);
  }

  getBibliografiaById(id: number): Observable<Bibliografia> {
    return this.http.get<Bibliografia>(`${this.baseUrl}/bibliografias/${id}`);
  }

  addBibliografia(bibliografia: Bibliografia): Observable<Bibliografia> {
    return this.http.post<Bibliografia>(`${this.baseUrl}/bibliografias`, bibliografia);
  }

  updateBibliografia(bibliografia: Bibliografia): Observable<Bibliografia> {
    return this.http.put<Bibliografia>(`${this.baseUrl}/bibliografias/${bibliografia.BibliografiaId}`, bibliografia);
  }

  deleteBibliografia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/bibliografias/${id}`);
  }

  updateModoTransporte(modo: ModoTransporte): Observable<ModoTransporte> {
    return this.http.put<ModoTransporte>(`${this.baseUrl}/modo_transporte/${modo.Modo_TransporteId}`, modo);
  }
  
  updateBatalla(batalla: Batalla): Observable<Batalla> {
    return this.http.put<Batalla>(`${this.baseUrl}/batallas/${batalla.BatallaId}`, batalla);
  }

  // Métodos para obtener datos por DiosId
  getMitosByDiosId(diosId: number): Observable<Mito[]> {
    return this.http.get<Mito[]>(`${this.baseUrl}/mitos/dios/${diosId}`);
  }

  getModoTransporteByDiosId(diosId: number): Observable<ModoTransporte[]> {
    return this.http.get<ModoTransporte[]>(`${this.baseUrl}/modo_transporte/dios/${diosId}`);
  }

  getActualentesByDiosId(diosId: number): Observable<Actualente[]> {
    return this.http.get<Actualente[]>(`${this.baseUrl}/actualentes/dios/${diosId}`);
  }

  getBibliografiasByDiosId(diosId: number): Observable<Bibliografia[]> {
    return this.http.get<Bibliografia[]>(`${this.baseUrl}/bibliografias/dios/${diosId}`);
  }

  getBatallasByDiosId(diosId: number): Observable<Batalla[]> {
    return this.http.get<Batalla[]>(`${this.baseUrl}/batallas/dios/${diosId}`);
  }

  guardarBatallasDeDios(diosId: number, ids: number[]): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/diosbatallas/${diosId}`, { BatallasIds: ids });
  }

  desvincularBatalla(diosId: number, batallaId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/diosbatallas/${diosId}/${batallaId}`);
  }

  deleteActualente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/actualentes/${id}`);
  }

  // Obtener un Actualente por su ID
  getActualenteById(id: number): Observable<Actualente> {
    return this.http.get<Actualente>(`${this.baseUrl}/actualentes/${id}`);
  }

  // Crear un nuevo Actualente
  addActualente(actualente: Omit<Actualente, 'ActualenteId'>): Observable<Actualente> {
    return this.http.post<Actualente>(`${this.baseUrl}/actualentes`, actualente);
  }

  // Actualizar un Actualente existente
  updateActualente(actualente: Actualente): Observable<void> {
    return this.http.put<void>(
      `${this.baseUrl}/actualentes/${actualente.ActualenteId}`,
      actualente
    );
  }
}
