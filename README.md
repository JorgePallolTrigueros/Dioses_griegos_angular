# Olimpo · Atlas de mitología griega

![Atenea ante el paisaje del Olimpo](proyecto-dioses/public/olimpo.jpg)

Catálogo interactivo de dioses, mitos y batallas. Busca por nombre, símbolo o poder, filtra por mitología o clase y descubre qué divinidades participaron en una misma batalla.

## Probar la aplicación

Usa Node.js 24.15 o posterior de la rama 24, o Node.js 26 con npm. Desde la raíz del proyecto ejecuta lo siguiente.

```sh
npm run setup
npm run demo
```

Abre [Olimpo](http://127.0.0.1:8080/) o la [documentación interactiva de la API](http://127.0.0.1:8080/docs/). Con Ctrl+C se detiene el servidor iniciado en esa terminal.

La demo carga cuatro fichas y tres batallas en una base SQLite temporal. Puedes editar el catálogo sin configurar claves. Los cambios se descartan al reiniciar. La demo no utiliza MySQL.

Para probar la edición, busca «poseidon» sin tilde, abre **Poseidón** y pulsa **Asociar**. Marca **Gigantomaquia**, guarda y recarga la página. **Desvincular** quita una batalla de una ficha. **Eliminar** desde el catálogo de batallas afecta a todas sus asociaciones.

## Versión para el portfolio

Al empaquetar el catálogo con los ejemplos de `Dioses/database/demo.js` en `globalThis.OLIMPO_DEMO` antes del arranque, Angular usa rutas con almohadilla y resuelve las operaciones en la memoria de cada pestaña. Al recargar se recuperan los ejemplos. Para trabajar con la API local, basta con ejecutar la aplicación normalmente.

## Estructura

| Directorio | Responsabilidad |
| --- | --- |
| [proyecto-dioses](proyecto-dioses) | Angular 22 y TypeScript. Búsqueda sin tildes, fichas, formularios, diálogos nativos y animaciones que respetan la preferencia de movimiento reducido. |
| [Dioses](Dioses) | API Express 5 con rutas bajo `/v1`, consultas parametrizadas y guardado transaccional. |
| [Dioses/database](Dioses/database) | Conexión MySQL y datos de demostración independientes. |
| [Contrato OpenAPI](Dioses/api/openapi.yaml) | Operaciones, modelos y permisos de acceso. |

## Trabajar con datos persistentes

Consulta la [configuración de la API](Dioses/README.md) antes de usar una base existente. Una vez configurado `Dioses/.env`, ejecuta `npm start` en la raíz. El catálogo queda en modo de lectura si no hay una clave de administración válida.

## Verificación

| Comando en la raíz | Resultado |
| --- | --- |
| `npm test` | Pruebas HTTP con SQLite en memoria y pruebas de Angular con Vitest y jsdom. |
| `npm run build` | Compilación optimizada para producción. |
| `npm run audit` | Consulta los avisos conocidos en ambos árboles de dependencias, incluidas las herramientas de desarrollo. |

Las pruebas automatizadas no requieren credenciales. Para desarrollo con recarga automática, consulta la [guía del frontend](proyecto-dioses/README.md).
