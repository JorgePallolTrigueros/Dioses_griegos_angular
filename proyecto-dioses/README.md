# Interfaz de Olimpo

La aplicación usa Angular 22 y TypeScript. Los retratos y la portada se sirven desde [public](public). La navegación, los diálogos de edición y las animaciones funcionan con el navegador y CSS.

## Desarrollo

Después de ejecutar `npm run setup` desde la raíz, inicia `npm run demo` dentro de `Dioses` y `npm start` dentro de `proyecto-dioses` en terminales separadas. Abre [el servidor de desarrollo](http://localhost:4200). La web usará la API local de `http://localhost:8080/v1`.

## Validación

- `npm test -- --watch=false` ejecuta las pruebas con Vitest y jsdom.
- `npm run build` escribe la web en `dist/proyecto-dioses/browser`. Esta versión usa la ruta relativa `/v1` y puede servirse desde Express.

Para el arranque en una sola terminal, consulta la [guía principal](../README.md).
