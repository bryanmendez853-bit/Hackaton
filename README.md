# MADERA SMART VES

Sistema para optimizar el aprovechamiento de madera: diseñador 3D, inventario, optimización de cortes, plano 2D y reportes. Los datos y las operaciones se guardan en Supabase.

## Estructura

```
index.html              Página principal (solo carga los archivos en orden)
vercel.json             Configuración de Vercel
css/styles.css          Estilos
js/config.js            URL y clave pública de Supabase
js/db.js                Capa de datos (guardar y leer en Supabase)
js/core.js              Utilidades, datos iniciales, migración
js/optimizer.js         Algoritmo de cortes y estadísticas
js/plan-svg.js          Plano 2D de cada tablero
js/components.js        Componentes de interfaz, QR, etiquetas
js/furniture-models.js  Modelos de muebles y cálculo del despiece
js/viewer3d.js          Visor 3D (Three.js)
js/designer.js          Pestaña Diseñador 3D y cotizador
js/history.js           Pestaña Operaciones (historial)
js/app.js               Aplicación principal y pestañas
```

El orden de carga en `index.html` importa: cada archivo usa lo definido en los anteriores.

## Base de datos (Supabase, proyecto `madera-smart-ves`)

| Tabla | Qué guarda |
|---|---|
| `tableros` | Inventario de planchas, stock y precio |
| `retazos` | Retazos con su código correlativo |
| `config` | Margen, herrajes, kerf, modalidad, contadores |
| `ordenes` | Producciones confirmadas (solo se agregan) |
| `operaciones` | Bitácora de cada acción (solo se agrega) |

Si no hay conexión, la app sigue funcionando en modo local.

## Publicar en Vercel

**Opción A, con GitHub (recomendada):** sube esta carpeta a un repositorio, entra a vercel.com, Add New, Project, importa el repositorio y pulsa Deploy. No necesita comandos de build.

**Opción B, desde la terminal:** dentro de la carpeta ejecuta `npx vercel --prod`.

## Seguridad

La clave de `js/config.js` es la clave pública (anon) de Supabase y puede estar en el código. Hoy las tablas de inventario son editables por cualquiera que abra la página. Si la app va a ser pública, agrega inicio de sesión con Supabase Auth y restringe las políticas RLS.
