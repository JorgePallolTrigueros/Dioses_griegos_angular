PRAGMA foreign_keys = ON;
CREATE TABLE categorias (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, definicion TEXT);
CREATE TABLE dios (Id INTEGER PRIMARY KEY, Name TEXT NOT NULL, Origen TEXT, Descripcion TEXT,
  Simbolo TEXT, Poderes TEXT, Genero TEXT, Clase TEXT, Mitologia TEXT, Fotografia TEXT, Id_mitologia INTEGER);
CREATE TABLE batallas (BatallaId INTEGER PRIMARY KEY, Nombre TEXT NOT NULL UNIQUE);
CREATE TABLE diosbatallas (
  DiosId INTEGER REFERENCES dios ON DELETE CASCADE,
  BatallaId INTEGER REFERENCES batallas ON DELETE CASCADE,
  FechaParticipacion TEXT,
  PRIMARY KEY (DiosId, BatallaId)
);
CREATE TABLE mito (Id INTEGER PRIMARY KEY, Historia TEXT, DiosId INTEGER REFERENCES dios ON DELETE CASCADE);
CREATE TABLE actualentes (ActualenteId INTEGER PRIMARY KEY, Estado TEXT, Informacion TEXT, DiosId INTEGER REFERENCES dios ON DELETE CASCADE);
CREATE TABLE modo_transporte (Modo_TransporteId INTEGER PRIMARY KEY, Medio TEXT, DiosId INTEGER REFERENCES dios ON DELETE CASCADE);
CREATE TABLE bibliografias (BibliografiaId INTEGER PRIMARY KEY, Referencia TEXT, DiosId INTEGER REFERENCES dios ON DELETE CASCADE);
CREATE TABLE usuarios (UsuarioId INTEGER PRIMARY KEY, Nombre TEXT, Correo TEXT UNIQUE, Contraseña TEXT NOT NULL);

INSERT INTO dios VALUES
  (1, 'Zeus', 'Creta', 'Rey del Olimpo, señor del cielo y guardián de los juramentos.', 'Rayo', 'Trueno y tormentas', 'Masculino', 'Celeste', 'Griega', 'zeus.jpg', 1),
  (2, 'Atenea', 'Olimpo', 'Diosa de la sabiduría, la estrategia y las artes del telar.', 'Lechuza', 'Sabiduría y estrategia', 'Femenino', 'Olímpica', 'Griega', 'atenea.jpg', 1),
  (3, 'Poseidón', 'Mar Egeo', 'Señor de los mares, capaz de agitar las aguas y hacer temblar la tierra.', 'Tridente', 'Mares y terremotos', 'Masculino', 'Marino', 'Griega', 'poseidon.jpg', 1),
  (4, 'Artemisa', 'Delos', 'Diosa de la caza y protectora de los bosques y los animales salvajes.', 'Arco', 'Caza y naturaleza', 'Femenino', 'Olímpica', 'Griega', 'artemisa.jpg', 1);
INSERT INTO batallas VALUES (1, 'Titanomaquia'), (2, 'Gigantomaquia'), (3, 'Guerra de Troya');
INSERT INTO diosbatallas (DiosId, BatallaId) VALUES (1,1),(1,2),(2,2),(2,3),(3,1),(3,3),(4,3);
INSERT INTO mito (DiosId, Historia) VALUES
  (1, 'Rea escondió a Zeus en Creta y entregó a Crono una piedra envuelta en pañales.'),
  (2, 'Atenea ofreció un olivo a los habitantes de Atenas. Su regalo le ganó el patronazgo de la ciudad.'),
  (3, 'Al golpear la roca con su tridente, Poseidón hizo brotar un manantial de agua salada en la Acrópolis.'),
  (4, 'Cuando Acteón sorprendió a Artemisa en el bosque, la diosa lo transformó en ciervo.');
INSERT INTO bibliografias (DiosId, Referencia) VALUES (1, 'Hesíodo, Teogonía'), (2, 'Homero, Odisea'), (3, 'Homero, Odisea'), (4, 'Ovidio, Metamorfosis, libro III');
