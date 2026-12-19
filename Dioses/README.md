# API de Olimpo

El servidor escucha en la interfaz local `127.0.0.1` y sirve la web compilada, la API en `/v1` y Swagger UI en [`/docs/`](http://127.0.0.1:8080/docs/). Desde este directorio, `npm run demo` arranca la API con SQLite en memoria y `npm start` utiliza MySQL. Para compilar la web al mismo tiempo, usa los [comandos de la raíz](../README.md).

## Configurar MySQL

1. Prepara una base de pruebas con el esquema del proyecto. Usa una cuenta propia de la aplicación con permisos de lectura, alta, cambio y baja solo sobre sus tablas. La aplicación no crea tablas ni migra datos al arrancar.
2. Copia [`.env.example`](.env.example) en `.env` dentro de `Dioses`. Completa `DB_USER` y `DB_PASSWORD`. Revisa `DB_HOST`, `DB_PORT` y `DB_NAME`. El puerto HTTP por defecto es 8080.
3. Para habilitar la edición del catálogo, define `ADMIN_TOKEN` con una clave aleatoria de al menos 32 caracteres. Puedes generar una en tu terminal con el comando siguiente. Mantenla fuera del repositorio y del código Angular.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

4. Arranca la aplicación y abre **Acceso** en la cabecera. La clave permanece en memoria hasta salir del modo de edición o recargar. Los clientes HTTP usan la cabecera `Authorization` con el esquema `Bearer`. La gestión de usuarios exige autorización incluso para consultar la lista.

## Compatibilidad y alcance

- Usa tablas transaccionales InnoDB. La tabla `diosbatallas` necesita una clave única sobre `(DiosId, BatallaId)` y el campo `FechaParticipacion`. Al cambiar la selección se conservan las fechas de los vínculos existentes.
- Comprueba que `dios` tiene `Id_mitologia` y que `usuarios.Contraseña` admite el formato de hash, por ejemplo con `VARCHAR(255)`. [demo.sql](database/demo.sql) documenta los campos utilizados y está escrito para SQLite.
- Las contraseñas nuevas o reemplazadas se almacenan con scrypt y sal aleatoria. Las contraseñas antiguas requieren un restablecimiento independiente. Sustituye también las credenciales de base de datos que hayan aparecido en versiones públicas y en cualquier otro servicio que las reutilice. [Guía de GitHub](https://docs.github.com/es/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
- Esta configuración está pensada para uso local. Para publicar un servicio multiusuario hace falta configurar HTTPS, identidades y permisos por usuario, además de revisar la base de datos de destino. La clave de edición da acceso administrativo compartido.

## Operaciones de batallas

`GET /v1/batallas/{id}` obtiene una batalla. `GET /v1/batallas/dios/{diosId}` devuelve las de una divinidad. `POST /v1/diosbatallas` añade un solo vínculo. `PUT /v1/diosbatallas/{diosId}` guarda la selección completa en una transacción.

```json
{ "BatallasIds": [1, 3] }
```

Una lista vacía retira todos los vínculos de esa ficha. Si falta el campo o hay identificadores repetidos o inválidos, se rechaza la solicitud. Para quitar una sola relación usa `DELETE /v1/diosbatallas/{diosId}/{batallaId}`.

Ejecuta `npm test` desde este directorio para probar la API sin modificar datos reales.
