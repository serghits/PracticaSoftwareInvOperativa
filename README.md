# OptiGraf Lab — Calculadora de Investigación Operativa

Aplicación web modular en **Vite + React + TypeScript (strict)** que implementa **59 métodos numéricos de Investigación Operativa**, con resolución paso a paso, visualización SVG declarativa, historial persistente con comparación lado a lado y exportación diferida (lazy) a PDF y PNG.

## Stack Técnico

- **Build & Runtime:** Vite 8 + React 19 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Estado global:** Zustand (`useMethodStore`, `useHistoryStore`, `useUIStore`)
- **Estilos:** Tailwind CSS + CSS Custom Properties (`src/styles/tokens.css`)
- **Tipografía e iconos:** Archivo, Lato, Spline Sans Mono + Material Symbols Outlined
- **Exportación lazy:** `html2pdf.js`, `html2canvas` y `jspdf` cargados únicamente bajo demanda con `import()`
- **Testing & Calidad:** Vitest + Testing Library + ESLint + Prettier

## Instalación y Comandos

Antes de iniciar el servidor, copia `.env.example` a `.env.local` y configura `DATABASE_URL` con la URL de Neon. La URL se lee únicamente en el servidor y `.env.local` está excluido de Git. Al arrancar, el servidor crea la tabla `optigraf_history` si todavía no existe.

```bash
npm install          # Instala dependencias
npm run dev          # Inicia la interfaz en http://localhost:3002
npm run dev:api      # En otro terminal, inicia API y PostgreSQL en puerto 3001
npm run typecheck    # Ejecuta tsc --noEmit
npm run lint         # Ejecuta eslint . --max-warnings=0
npm run test         # Ejecuta la suite Vitest
npm run build        # Compila bundle de producción en dist/
npm run start        # Sirve dist/ y la API en producción
```

El historial se sincroniza con PostgreSQL y conserva una copia local en el navegador. Cada navegador usa una sesión anónima propia; todavía no hay inicio de sesión ni sincronización entre dispositivos.

## Arquitectura y Estructura de Carpetas

- `src/domain/`: **Núcleo matemático puro** sin dependencias de React ni del DOM (`types/`, `solvers/`, `examples/`, `validation/`, `utils/`). Facilita pruebas unitarias rápidas y reutilización.
- `src/catalog/`: Metadatos de las 5 categorías y los 59 métodos (`id`, `fn`, `type`, `subType`, descripción y complejidad).
- `src/store/`: Slices de Zustand desacoplados para el estado del método activo, historial persistido en `localStorage` (con respaldo en memoria para iframes opacos) y estado de UI.
- `src/features/`: Módulos por característica (`header/`, `sidebar/`, `method-header/`, `input-form/`, `procedure/`, `diagram/`, `result/`, `export/`, `history/`). Todos los diagramas SVG se renderizan como JSX puro.
- `src/components/ui/`: Primitivas accesibles reutilizables (`Button`, `Input`, `Select`, `Toggle`, `Table`, `Modal`, `Drawer`, `Toast`, `ErrorBox`, `Banner`).
- `src/hooks/`: Hooks de persistencia segura, debounce para búsqueda y exportación diferida.
- `tests/`: Pruebas unitarias de solvers, validadores y smoke test sobre los 59 métodos.

## Cómo agregar un método nuevo (ejemplo: método #60)

1. **Definir el solver puro** en la carpeta correspondiente dentro de `src/domain/solvers/<familia>/miMetodo.ts` exportando `solveMiMetodo(input): SolverResult` (retornando `iterations` y, si aplica, `diagramData` tipado).
2. **Registrar el solver** en `src/domain/solvers/registry.ts` dentro de `SOLVER_REGISTRY` bajo la clave `miMetodo`.
3. **Registrar los metadatos** en `src/catalog/methods.ts` añadiendo el objeto `{ id: 60, cat: '...', type: '...', subType: '...', nombre: '...', short: '...', fn: 'miMetodo', desc: '...' }`.
4. *(Opcional)* Si el método requiere un ejemplo inicial distinto al estándar de su familia, añade un caso por `meta.id === 60` en `src/domain/examples/examples.ts` y reglas específicas en `src/domain/validation/validators.ts`.
5. **Añadir prueba unitaria** en `tests/solvers/miMetodo.test.ts` y verificar con `npm run test` y `npm run typecheck`.
