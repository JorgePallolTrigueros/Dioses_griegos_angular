export interface Dios {
  Id: number;
  Name: string;
  Origen: string | null;
  Descripcion: string | null;
  Simbolo: string | null;
  Poderes: string | null;
  Genero: string | null;
  Clase: string | null;
  Mitologia: string | null;
  Fotografia: string | null;
  Id_mitologia: number | null;
}

export interface Mito {
  Id: number;
  Historia: string;
  DiosId: number;
}

export interface Actualente {
  ActualenteId: number;
  Estado: string;
  Informacion: string;
  DiosId: number;
}

export interface Batalla {
  BatallaId: number;
  Nombre: string;
  seleccionada?: boolean;
}

export interface Bibliografia {
  BibliografiaId?: number;
  Referencia: string;
  DiosId: number;
}

export interface ModoTransporte {
  Modo_TransporteId: number;
  Medio: string;
  DiosId: number;
}

export interface Categoria {
  idCategoria: number;
  Nombre: string;
  definicion: string;
}
