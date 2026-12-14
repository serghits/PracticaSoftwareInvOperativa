# AUDIT_REPORT.md — Auditoría Técnica de OptiGraf Lab

> **Fecha de auditoría:** 2026-12-13  
> **Estado de línea base:** Código extraído del ZIP original (`optigraf-lab`, 59 métodos) con modularización previa de AI Studio.  
> **Regla de fase:** En esta Fase 1 **no se modificó código fuente**; únicamente se extrajo el proyecto, se inicializó Git (`chore: import extracted optigraf-lab baseline`) y se instalaron dependencias temporalmente con `npm install --legacy-peer-deps --no-package-lock` para ejecutar las verificaciones base.

---

## 0. Resultado de Línea Base (`typecheck`, `lint`, `test`, `build`)

| Comando | Resultado | Detalle observado |
|---|---|---|
| `npm install` | **FALLA (`ERESOLVE`)** | Conflicto de peer dependencies: `package.json` fija `esbuild@^0.25.0`, pero `vite@8.4.2` (resuelto desde `^8.3.0`) declara `peerOptional esbuild@"^0.27.0 \|\| ^0.28.0"`. Además `jsdom@31.3.0` y `undici@8.14.1` emiten `EBADENGINE` en Node `v22.18.0` (piden `>=22.19.0` / `^22.22.2`). |
| `npm run typecheck` | **PASA (exit 0)** | `tsc --noEmit` sin errores de tipos en la configuración actual. |
| `npm run lint` | **PASA (exit 0)** | `eslint . --max-warnings=0` sin advertencias (ignora `public/` y `.eslintrc.cjs`). |
| `npm run test` | **FALLA / SE CUELGA** | `vitest run` queda bloqueado indefinidamente con el entorno `jsdom` por defecto en Node `v22.18.0`. Al ejecutar con `--pool=forks --environment=node`, falla antes de correr tests porque `tests/setup.ts` importa `@testing-library/jest-dom/vitest`, el cual requiere `@testing-library/dom` (paquete faltante en `package.json`). |
| `npm run build` | **PASA con warning** | `vite build` genera `dist/` en 2.35s, pero emite warning de chunk > 500 kB (`dist/assets/html2pdf-BNe_fsYk.js`: 734.69 kB). Además copia `public/assets/aistudio/optigraf_lab_calculadora_de_io_919c93ac.html` (180 KB) dentro de `dist/`. |

---

## 2.1 Inventario de Errores

| ID | Archivo | Línea | Tipo | Severidad | Descripción |
|---|---|---|---|---|---|
| E01 | `package.json` | 39 | sintaxis / deps | **crítica** | `esbuild@^0.25.0` provoca `npm error code ERESOLVE` al correr `npm install` estándar frente a `vite@^8.3.0` (`vite@8.4.2`), bloqueando la instalación limpia del proyecto. |
| E02 | `package.json` / `tests/setup.ts` | 1, 14 | sintaxis / deps | **crítica** | Falta `@testing-library/dom` (requerido por `@testing-library/jest-dom/vitest` en `tests/setup.ts`) y `jsdom@31.3.0` es incompatible con Node `v22.18.0` (`EBADENGINE`), haciendo que `npm run test` se cuelgue o falle en todos los suites. |
| E03 | `src/domain/solvers/linear/dantzigWolfe.ts` | 24-43 | lógica | **crítica** | Solver simulado/engañoso: resuelve primero el problema completo con `runTwoPhaseTableau(input)` y luego genera 3 propuestas fijas con `lambdas = [0, 0.5, 1]` sin ejecutar un Problema Maestro Restringido (RMP) ni generación iterativa de columnas por precios duales. |
| E04 | `src/domain/solvers/linear/benders.ts` | 8-55 | lógica | **crítica** | Solver simulado/engañoso: resuelve primero el modelo completo con `runTwoPhaseTableau(input)` para obtener `x1Opt`, y luego evalúa 3 puntos fijos `[0, x1Opt / 2, x1Opt]` en lugar de ejecutar cortes iterativos Maestro ↔ Subproblema dual hasta cerrar la brecha `UB - LB`. |
| E05 | `src/domain/solvers/integer/bnbCore.ts` | 121, 184-210 | lógica | **crítica** | `planosCorte.ts` y `branchAndCut.ts` pasan `useCuts: true`, pero `solveBnBCore` no agrega ningún plano de corte al LP (solo cambia el texto a `'Corte + Ramificación'`); `extractGomoryCutStep` únicamente formatea un corte descriptivo de la raíz sin re-optimizar. |
| E06 | `src/domain/solvers/transport/steppingStone.ts` | 6-8 | lógica / duplicación | **crítica** | `solveSteppingStone` es idéntico a `solveModi`: llama a `vogelInitial` + `optimizeTransportModi` sin implementar la evaluación explícita de circuitos cerrados por celda vacía de Stepping Stone. |
| E07 | `src/domain/solvers/transport/transbordo.ts` | 6-16 | lógica | **crítica** | Solo añade un paso textual sobre un buffer `B`, pero ejecuta `vogelInitial(input)` + `optimizeTransportModi` sobre la matriz original sin modelar nodos intermedios de transbordo ni capacidad/amortiguación `B`. |
| E08 | `src/domain/solvers/integer/geometrica.ts` | 8-20 | lógica | **crítica** | Ignora `input.c`, `input.objetivo` e `input.restriccion`; reemplaza la entrada con `Math.max(0.5, Math.abs(...))` sobre un posinomio fijo de 3 términos (`x^2, y^2, x^-1 y^-1`) con pesos duales constantes `(0.25, 0.25, 0.5)`. |
| E09 | `src/domain/solvers/project/projectCore.ts` | 59-71 | lógica | **crítica** | No detecta ciclos de precedencias ni predecesoras inexistentes: si `guard` expira por un ciclo (`A -> B -> A`), fuerza las actividades restantes en `ordered` y devuelve un cronograma falso con `ok: true`. |
| E10 | `src/domain/solvers/project/crashing.ts` | 22-35 | lógica | **crítica** | Con rutas críticas paralelas, reduce 1 actividad crítica por paso y suma `reducedDays++` y `crashCosto` aunque la duración total del proyecto `nextSched.durTotal` no disminuya. Además, si `dur - crashDur < 1`, restar `1` deja la duración por debajo de `crashDur`. |
| E11 | `src/domain/solvers/transport/transporteCapacidad.ts` | 18, 22-50 | lógica | **alta** | Si `capacidades[i][j] === 0`, lo interpreta como capacidad ilimitada en vez de ruta bloqueada (`0`). Además es una heurística voraz de una sola pasada que no optimiza costos ni encuentra factibilidad cuando existen rutas alternativas. |
| E12 | `src/features/input-form/TransportForm.tsx` / `CostMatrixTable.tsx` | 70-99 | lógica / UI | **alta** | En el método 35 (`Transporte con capacidad`), el formulario no muestra campos para editar `capacidades[i][j]`; el usuario no puede ingresar cotas de ruta. |
| E13 | `src/domain/solvers/network/fordFulkerson.ts` / `flujoCostoMinimo.ts` | 20 / 21, 27 | lógica | **alta** | Ambos sustituyen `e.cap === 0` por `e.peso` (`e.cap > 0 ? e.cap : e.peso`), impidiendo modelar arcos bloqueados (`cap = 0`). En `flujoCostoMinimo.ts`, además se ignora `!input.dirigido` y se envía todo el flujo máximo posible sin validar ciclos negativos iniciales. |
| E14 | `src/domain/solvers/network/circulacion.ts` | 7-45 | lógica | **alta** | Ejecuta `runMaxFlowCore` de `origen` a `destino` y simula un arco de retorno `t -> s` sin soportar cotas inferiores (`l_ij`) ni balances de oferta/demanda por nodo. |
| E15 | `src/domain/solvers/network/prim.ts` / `kruskal.ts` | 15-48 / 15-35 | lógica | **alta** | En grafos desconectados, ambos devuelven `ok: true` reportando un MST válido cuando solo obtuvieron un bosque parcial (`chosen.size < nodes.length - 1`). |
| E16 | `src/domain/solvers/network/floydWarshall.ts` | 32-67 | lógica | **alta** | No verifica ciclos negativos (`dist[i][i] < 0`); si existe uno, la reconstrucción del camino puede corromperse sin devolver error. |
| E17 | `src/domain/solvers/network/rutaMasCorta.ts` | 103-105 | lógica | **alta** | Llama directamente a `runDijkstraCore(input)` sin rechazar pesos negativos ni delegar a Bellman-Ford (a diferencia de `dijkstra.ts`, que sí los rechaza). |
| E18 | `src/domain/solvers/network/tsp.ts` / `vrp.ts` / `carteroChino.ts` | 15, 49 / 17 / 55 | lógica | **alta** | `tsp.ts` y `vrp.ts` usan el centinela mágico `1e6` para aristas faltantes y no fallan ante grafos desconectados; `carteroChino.ts` omite silenciosamente pares con `bestD === Infinity` devolviendo `ok: true`. |
| E19 | `src/domain/solvers/linear/analisisSensibilidad.ts` | 61-69 | lógica | **alta** | El cálculo de rangos de optimalidad para variables básicas `c_j` usa los signos de `max` (`aij > 0 -> dec`, `aij < 0 -> inc`) sin invertirlos para `objetivo === 'min'` (donde la fila Z almacena `c_j - z_j`). Además, en `rhsRows` (l. 19), restricciones `>=` (`e_i`) o `=` no tienen columna `s_i` y reportan `[-∞, +∞]` falsamente. |
| E20 | `src/domain/solvers/linear/metodoGrafico.ts` | 6-51 | lógica | **alta** | No detecta regiones factibles **no acotadas** (p. ej. `Max x1 + x2` con `x1 >= 1, x2 >= 1` devuelve el vértice `(1, 1)` como óptimo). Tampoco valida `input.z.length === 2` dentro del propio solver si se invoca sin el validador externo. |
| E21 | `src/domain/solvers/linear/tableauCore.ts` / `simplexRevisado.ts` / `mGrande.ts` / `dualSimplex.ts` | 101, 176 / 44 / 97 / 57 | lógica | **alta** | Todos tienen límites fijos de iteraciones (`15–25`); al alcanzar el tope sin converger salen del bucle silenciosamente y devuelven `ok: true` con una solución no óptima. En `tableauUtils.ts:41`, `pivotTableau` divide por `pivVal` sin verificar `Math.abs(pivVal) < EPS`. |
| E22 | `src/domain/solvers/integer/bnbCore.ts` | 39, 125 | lógica | **alta** | Límites duros `seq >= 25` y `depth >= 4` truncan el árbol Branch & Bound sin emitir advertencia ni error de optimalidad no garantizada (puede devolver solución subóptima o falso infactible). |
| E23 | `src/domain/solvers/integer/cuadratica.ts` / `kkt.ts` / `noLineal.ts` / `gradiente.ts` / `newton.ts` | varias | lógica | **alta** | `cuadratica.ts` fuerza toda desigualdad (`<=`, `>=`) como igualdad activa; `kkt.ts` no valida signo de `μ` según `max`/`min` ni concavidad/convexidad; `noLineal.ts` usa `mu=50` y `stepSize=0.008` fijos y reporta `ok: true` aunque no converja ni cumpla la restricción; `gradiente.ts` y `newton.ts` no validan sentido `max`/`min` respecto a la definida positiva/negativa de la Hessiana. |
| E24 | `src/domain/solvers/integer/numericCore.ts` | 18-47 | lógica / validación | **alta** | `parseLinearConstraint` hace fallback silencioso a `{ px: 1, py: 1, op: '=', rhs: 5 }` cuando la expresión de restricción es inválida o `rhs` es `NaN`, ocultando errores de entrada al usuario. |
| E25 | `src/domain/validation/validators.ts` | 31-38, 108-115, 119-149, 151-178 | validación | **alta** | Falta validar: (1) RHS negativo en PL cuando corresponda o precondiciones por método; (2) `crashDur <= dur`, `crashCosto >= 0`, `rec >= 0`, ciclos y predecesoras válidas en `validateProject`; (3) `restriccion` válida en `validateNumeric`; (4) no exigir `destino` en métodos MST/TSP/VRP/Cartero Chino si no aplica; (5) los solvers no invocan su validador interno (`runSolver` o cada `solveXxx` debe validar precondiciones y retornar `{ ok: false, error }` si se llaman directamente). |
| E26 | `src/store/useMethodStore.ts` | 118-163, 178-184 | estado / lógica | **alta** | `clearInputs()` no contempla `meta.type === 'numericos'` (el botón "Limpiar" no hace nada en los métodos 20–26). Además, `calculate()` cuando `res.ok === false` conserva el `result` anterior visible en pantalla en lugar de limpiar o mostrar el fallo de iteraciones. |
| E27 | `src/features/input-form/PLForm.tsx` / `NetworkForm.tsx` / `ProjectForm.tsx` | varias | UI / lógica | **media** | `PLForm` no permite agregar/quitar variables de decisión (`x_j`); `NetworkForm` no expone selector de grafo `dirigido / no dirigido` y mantiene en estado un `origen`/`destino` borrado hasta que el usuario cambia el `<Select>`; `ProjectForm` (`handleAdd`, l. 26) genera nombres con `65 + length` causando IDs duplicados tras borrar actividades. |
| E28 | `src/features/diagram/GraphicalDiagram.tsx` | 108-118 | lógica / SVG | **media** | La recta objetivo `Z` falla si `z[0] === 0` (traza diagonal hacia `(maxX, 0)` en lugar de línea horizontal) y no se dibuja si `z[1] === 0`. |
| E29 | `src/features/export/exportService.ts` | 12-146, 17-125, 138 | DOM / estilo | **media** | Usa manipulación imperativa (`document.createElement`, `createRoot`, `setTimeout(60)`), 18 colores hex hardcoded (`#121318`, `#E3E1E9`, `#444651`, `#B6C4FF`, etc.) fuera de `tokens.css`, y `HistoryPrintView` **omite `p.tabla`**, perdiendo todas las tablas al exportar desde Historial. |
| E30 | `src/index.css` / `src/features/diagram/GraphicalDiagram.tsx` | 49, 106-128 / 57 | estilo | **media** | Colores `rgba(...)` y `#ffffff` hardcoded en `.input-invalid`, `.cell-pivot-*`, `.cell-updated` y `<polygon fill="rgba(16, 185, 129, 0.2)" />` en lugar de tokens CSS. |
| E31 | `src/domain/solvers/linear/mGrande.ts` & `network/{floydWarshall,tsp,carteroChino,vrp}.ts` | varias | duplicación | **media** | `mGrande.ts` duplica normalización de restricciones, selección de pivote y razón mínima de `tableauCore.ts`/`tableauUtils.ts`. La matriz Floyd-Warshall all-pairs está copiada en 4 archivos de `network/`. `asignacion.ts` y `hungaro.ts` duplican exactamente el mismo wrapper. |
| E32 | `src/store/useMethodStore.ts` / `useHistoryStore.ts` / `hooks/useLocalStorage.ts` | 11 / 9 / 1-25 | arquitectura | **media** | Acoplamiento cruzado: `store/` importa utilidades de almacenamiento desde `hooks/useLocalStorage.ts` (que no es un hook React), mientras otros `hooks/` (`useExport`, `useLiveDiagramPreview`) importan desde `store/`. |
| E33 | `src/components/ui/Drawer.tsx` / `src/features/sidebar/Sidebar.tsx` | 28-31, 67 / 43-47 | accesibilidad | **media** | Cuando `Drawer` o `Sidebar` móvil están cerrados permanecen montados fuera de pantalla (`translate-x-*`) sin `inert` ni `hidden`/`invisible`, permitiendo foco por teclado (`Tab`) sobre elementos ocultos. Además `Drawer.tsx` filtra solo `button, input, select` en el focus trap y `Sidebar` móvil no cierra con `Escape`. |
| E34 | `src/components/ui/Modal.tsx` / `src/features/history/GlobalDialog.tsx` | 21-24 / 44-52 | accesibilidad | **media** | Al abrir un `input` dialog en `GlobalDialog`, el focus automático de `Modal` cae en el botón cerrar (`×`) del header antes que en el `<Input>`. |
| E35 | `src/styles/tokens.css` / `src/components/ui/Button.tsx` | 11, 18-19 / 15 | accesibilidad | **baja** | Contraste insuficiente WCAG AA (< 4.5:1) para texto pequeño en `--text-disabled` (`#8f909d` sobre `#292a2f`) y variante `danger` (`#ef4444` sobre `#3a1a1a` en botón `sm`). |
| E36 | `.eslintrc.cjs`, `bun.lock`, `.aistudio/`, `public/assets/aistudio/`, `vite.config.ts`, `package.json` | — | código muerto / higiene | **media** | Archivos residuales de AI Studio/Bun sin uso en runtime: `.eslintrc.cjs` (duplicado de `eslint.config.mjs`), `public/assets/aistudio/optigraf_lab_calculadora_de_io_919c93ac.html` (180 KB copiado a `dist/`), `.aistudio/` (180 KB), `vite.config.ts` plugin `copy-unbundled-src-assets` apuntando a `src/assets` inexistente, y dependencias declaradas no importadas (`@google/genai`, `express`, `dotenv`, `motion`). |
| E37 | `src/domain/solvers/linear/tableauCore.ts`, `bnbCore.ts`, `transportCore.ts`, `projectCore.ts`, `src/catalog/methods.ts` | — | estilo | **baja** | Archivos extensos o cerca del umbral de 250 líneas (`tableauCore.ts`: 245 líneas, `exportService.ts`: 224, `transportCore.ts`: 223, `bnbCore.ts`: 210, `useMethodStore.ts`: 198, `validators.ts`: 186) y mezcla parcial de identificadores español/inglés (`datosEntrada`, `metodoNombre`, `actividades`, `aristas`, `restricciones`, `pasos` junto a `currentMethodId`, `solveSimplex`, `HistoryEntry`). |
| E38 | `tests/solvers/hungaro.test.ts` | 24-25 | estilo / código muerto | **baja** | Comentarios de borrador residuales (`// Optimal: ... = 15? // Wait: ...`) dentro del test. Además, de los 59 métodos, solo 11 solvers cuentan con test unitario dedicado con caso verificado a mano (el resto solo tiene smoke test en `registryAll59.test.ts`). |

> **Nota positiva observada durante la auditoría:** No se encontró ningún `innerHTML`, `dangerouslySetInnerHTML`, `eval()`, `@ts-ignore`, `: any` / `as any` ni listeners de `scroll` inútiles en el código TypeScript actual; la separación básica de `src/domain/` sin imports de React/DOM ya existe y todos los diagramas se renderizan como JSX SVG.

---

## 2.2 Inventario de Archivos

### Raíz y configuración
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `package.json` | 48 | Manifiesto npm, scripts y dependencias (con conflicto `esbuild` y deps sin uso) | Sí | No (limpiar deps) |
| `tsconfig.json` | 27 | Configuración TS strict + `noUncheckedIndexedAccess` | Sí | No |
| `vite.config.ts` | 51 | Config Vite + Tailwind + manualChunks + plugin huérfano `copy-unbundled-src-assets` | Sí | No (limpiar plugin) |
| `vitest.config.ts` | 23 | Config Vitest (`jsdom`, `setupFiles`, cobertura de `src/domain`) | Sí | No |
| `tailwind.config.ts` | 38 | Mapeo de tokens CSS a utilidades Tailwind | Sí | No |
| `eslint.config.mjs` | 20 | Config ESLint v9/v10 flat | Sí | No |
| `.eslintrc.cjs` | 17 | Config ESLint legacy redundante (ignorada por `eslint.config.mjs`) | No (duplicado) | Mover a `_deprecated/` |
| `.prettierrc` | 6 | Reglas Prettier | Sí | No |
| `.env.example` | 11 | Variables de ejemplo legacy de AI Studio (`GEMINI_API_KEY`, `APP_URL`) | Sí | No (actualizar Fase 4) |
| `.gitignore` | 8 | Reglas de exclusión Git | Sí | No |
| `index.html` | 34 | HTML shell y carga de fuentes Google Fonts / Material Symbols | Sí | No |
| `metadata.json` | 6 | Metadatos AI Studio (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`) | No (residual) | Mover a `_deprecated/` |
| `README.md` | 45 | Documentación inicial del proyecto | Sí | Actualizar en Fase 5 |
| `bun.lock` | 2989 | Lockfile de Bun (no usado con npm) | Sí | Evaluar limpieza |
| `public/favicon.svg` | 7 | Icono SVG | Sí | No |
| `public/assets/aistudio/optigraf_lab_calculadora_de_io_919c93ac.html` | ~3100 | HTML monolítico original de AI Studio (se copia a `dist/`) | No (residual) | Mover a `_deprecated/` |
| `.aistudio/.../step_1_media_0.html` | ~3100 | Copia interna del HTML original en artefactos de AI Studio | No (residual) | Mover a `_deprecated/` |

### `src/` — Estilos, entrada y catálogo
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `src/main.tsx` | 10 | Montaje de React root | Sí | No |
| `src/App.tsx` | 39 | Layout principal de la aplicación | Sí | No |
| `src/index.css` | 131 | Base Tailwind, scrollbars y estilos `.io-table` / `.cell-*` (con `rgba` hardcoded) | Sí | No |
| `src/styles/tokens.css` | 26 | Bloque único de CSS Custom Properties (`:root`) | Sí | No |
| `src/styles/fonts.css` | 24 | Variables tipográficas e íconos Material Symbols | Sí | No |
| `src/catalog/categories.ts` | 9 | Catálogo de 5 categorías | Sí | No |
| `src/catalog/methods.ts` | 616 | Catálogo de los 59 métodos (exento de límite 250 líneas) | Sí | No |

### `src/domain/` — Tipos, utilidades, ejemplos, validación y registro
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `src/domain/types/index.ts` | 6 | Re-export barrel parcial de tipos | Sí | Evaluar eliminar/completar |
| `src/domain/types/method.types.ts` | 175 | Tipos centrales de catálogo, iteraciones, diagramas y `SolverResult` | Sí | No |
| `src/domain/types/pl.types.ts` | 34 | Tipos de entrada para Programación Lineal / Entera | Sí | No |
| `src/domain/types/transport.types.ts` | 17 | Tipos de entrada para Transporte y Asignación | Sí | No |
| `src/domain/types/network.types.ts` | 27 | Tipos de entrada para Redes y Grafos | Sí | No |
| `src/domain/types/project.types.ts` | 35 | Tipos de entrada para Proyectos PERT/CPM | Sí | No |
| `src/domain/types/numeric.types.ts` | 30 | Tipos de entrada para métodos numéricos / no lineales | Sí | No |
| `src/domain/utils/math.ts` | 39 | Constante `EPS`, redondeo, formato, `gcd`, `normalCdf`, `cloneData` | Sí | No |
| `src/domain/utils/matrix.ts` | 79 | Operaciones seguras de matrices/vectores e inversión Gauss-Jordan | Sí | No |
| `src/domain/utils/graph.ts` | 68 | `extractNodes`, `UnionFind`, `bfsPath` (no usada en solvers) | Parcial (`bfsPath` muerta) | No |
| `src/domain/examples/examples.ts` | 176 | Ejemplos por defecto para los 59 métodos | Sí | No |
| `src/domain/validation/validators.ts` | 186 | Validadores por familia (`validatePL`, `Transport`, `Network`, `Project`, `Numeric`) | Sí | Considerar dividir por dominio en Fase 3 |
| `src/domain/solvers/registry.ts` | 165 | Mapa `SOLVER_REGISTRY` de los 59 solvers y `runSolver` | Sí | No |

### `src/domain/solvers/` — Solvers (59 métodos + cores)
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `linear/tableauCore.ts` | 245 | Simplex Dos Fases (`runTwoPhaseTableau`) y re-exports | Sí | No (vigilar límite 250) |
| `linear/tableauUtils.ts` | 87 | Formateo de tabla, pivoteo, selección de columna/fila | Sí | No |
| `linear/metodoGrafico.ts` | 105 | Solver Método Gráfico (falta detectar no acotado) | Sí | No |
| `linear/simplex.ts` | 34 | Wrapper de `runTwoPhaseTableau` | Sí | No |
| `linear/simplexRevisado.ts` | 143 | Simplex Revisado con `B⁻¹` (cae en Dos Fases si hay `>=`/`=`) | Sí | No |
| `linear/dosFases.ts` | 28 | Wrapper de `runTwoPhaseTableau` | Sí | No |
| `linear/mGrande.ts` | 169 | Método de la M Grande (duplica pivoteo/razón) | Sí | No |
| `linear/primal.ts` | 40 | Formulación primal + `runTwoPhaseTableau` | Sí | No |
| `linear/dual.ts` | 65 | Construcción dual + precios sombra | Sí | No |
| `linear/dualSimplex.ts` | 126 | Algoritmo Dual Simplex | Sí | No |
| `linear/analisisSensibilidad.ts` | 114 | Sensibilidad `c_j` y `RHS` (bug de signo en `min`) | Sí | No |
| `linear/analisisParametrico.ts` | 56 | Variación paramétrica discreta `c + λΔc` | Sí | No |
| `linear/teoriaDualidad.ts` | 64 | Verificación de dualidad fuerte y holgura complementaria | Sí | No |
| `linear/dantzigWolfe.ts` | 81 | Stub/simulación sobre `fullCore` | No (stub) | Reescribir lógica |
| `linear/benders.ts` | 79 | Stub/simulación sobre `fullCore` | No (stub) | Reescribir lógica |
| `integer/bnbCore.ts` | 210 | Árbol B&B + helper `extractGomoryCutStep` | Parcial (2 responsabilidades) | Separar corte Gomory |
| `integer/ple.ts` | 11 | Wrapper B&B entero puro | Sí | No |
| `integer/pleMixta.ts` | 10 | Wrapper B&B mixto | Sí | No |
| `integer/binaria01.ts` | 11 | Wrapper B&B binario 0-1 | Sí | No |
| `integer/branchAndBound.ts` | 10 | Wrapper B&B con diagrama | Sí | No |
| `integer/planosCorte.ts` | 16 | Gomory sin corte real aplicado en el árbol | Parcial | Implementar corte real |
| `integer/branchAndCut.ts` | 16 | B&C sin corte real aplicado en el árbol | Parcial | Implementar corte real |
| `integer/numericCore.ts` | 47 | Evaluación cuadrática, gradiente y parser con fallback silencioso | Sí | No |
| `integer/cuadratica.ts` | 54 | Sistema KKT de igualdad forzada | Sí | No |
| `integer/noLineal.ts` | 50 | Penalización exterior con paso fijo | Sí | No |
| `integer/lagrange.ts` | 56 | Multiplicadores de Lagrange | Sí | No |
| `integer/kkt.ts` | 83 | Condiciones KKT (incompleto en signos de `μ`) | Sí | No |
| `integer/gradiente.ts` | 44 | Búsqueda por gradiente con paso exacto cuadrático | Sí | No |
| `integer/newton.ts` | 48 | Método de Newton con Hessiana | Sí | No |
| `integer/geometrica.ts` | 42 | Fórmula hardcodeada de 3 términos independiente del input real | No (stub) | Implementar bien o validar |
| `transport/transportCore.ts` | 223 | `vogelInitial`, `optimizeTransportModi` y re-exports | Parcial (Vogel + MODI juntos) | Separar Vogel si crece |
| `transport/transportUtils.ts` | 90 | Tabla visual, costo total y `findClosedLoop` | Sí | No |
| `transport/hungarianCore.ts` | 122 | Algoritmo Húngaro $O(n^3)$ | Sí | No |
| `transport/esquinaNoroeste.ts` | 48 | Esquina Noroeste | Sí | No |
| `transport/costoMinimo.ts` | 64 | Costo Mínimo | Sí | No |
| `transport/vogel.ts` | 17 | Wrapper de `vogelInitial` | Sí | No |
| `transport/modi.ts` | 18 | Wrapper de `vogelInitial` + `optimizeTransportModi` | Sí | No |
| `transport/steppingStone.ts` | 18 | Copia de `modi.ts` sin circuitos por celda vacía | No (duplicado/stub) | Implementar Stepping Stone |
| `transport/asignacion.ts` | 22 | Wrapper de `solveHungarianMatrix` | Sí | No |
| `transport/hungaro.ts` | 22 | Duplicado exacto de `asignacion.ts` | Sí | Compartir helper |
| `transport/transbordo.ts` | 27 | Wrapper falso que no construye la red de transbordo | No (stub) | Implementar transbordo real |
| `transport/transporteCapacidad.ts` | 61 | Heurística voraz con bug en `cap = 0` | Sí | Mejorar algoritmo |
| `transport/transporteDesequilibrado.ts` | 53 | Balanceo con nodo ficticio + MODI | Sí | No |
| `network/rutaMasCorta.ts` | 105 | `runDijkstraCore` + `solveRutaMasCorta` | Sí | No |
| `network/dijkstra.ts` | 14 | Guard de pesos negativos + `runDijkstraCore` | Sí | No |
| `network/bellmanFord.ts` | 101 | Bellman-Ford con detección de ciclos negativos | Sí | No |
| `network/floydWarshall.ts` | 106 | Floyd-Warshall todos los pares | Sí | No |
| `network/mst.ts` | 7 | Delega a `solveKruskal` | Sí | No |
| `network/prim.ts` | 55 | Algoritmo de Prim | Sí | No |
| `network/kruskal.ts` | 43 | Algoritmo de Kruskal | Sí | No |
| `network/flujoMaximo.ts` | 7 | Delega a `solveEdmondsKarp` | Sí | No |
| `network/fordFulkerson.ts` | 165 | `runMaxFlowCore` (BFS/DFS) + `solveFordFulkerson` | Sí | No |
| `network/edmondsKarp.ts` | 7 | Delega a `runMaxFlowCore('bfs')` | Sí | No |
| `network/flujoCostoMinimo.ts` | 124 | Flujo de costo mínimo por camino aumentante más corto | Sí | No |
| `network/circulacion.ts` | 46 | Envoltorio sobre `runMaxFlowCore` sin cotas inferiores | Parcial (stub) | Implementar real |
| `network/tsp.ts` | 122 | Heurística Vecino Más Cercano + 2-opt | Sí | Extraer helper all-pairs |
| `network/carteroChino.ts` | 97 | Paridad de grados + emparejamiento voraz | Sí | Extraer helper all-pairs |
| `network/vrp.ts` | 110 | Heurística de ahorros de Clarke-Wright | Sí | Extraer helper all-pairs |
| `network/asignacionRutas.ts` | 85 | DFS de hasta 20 rutas + ponderación inversa | Sí | No |
| `project/projectCore.ts` | 100 | Orden topológico + pasadas adelante/atrás PERT/CPM | Sí | No |
| `project/pert.ts` | 53 | PERT probabilístico | Sí | No |
| `project/cpm.ts` | 44 | Ruta crítica CPM | Sí | No |
| `project/gantt.ts` | 40 | Cronograma Gantt | Sí | No |
| `project/pdm.ts` | 44 | Precedencias PDM (solo FC lag=0) | Sí | No |
| `project/nivelacionRecursos.ts` | 77 | Desplazamiento voraz dentro de holguras | Sí | No |
| `project/crashing.ts` | 79 | Compresión marginal día por día (bug rutas paralelas) | Sí | No |
| `project/revisionPert.ts` | 46 | Cálculo Z y `normalCdf` para fecha objetivo | Sí | No |

### `src/store/`, `src/hooks/`, `src/components/ui/` y `src/features/`
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `src/store/useMethodStore.ts` | 198 | Slice de método activo, input, cálculo, validación y preview | Sí | No |
| `src/store/useHistoryStore.ts` | 150 | Slice de historial en `localStorage`, filtros y comparación | Sí | No |
| `src/store/useUIStore.ts` | 64 | Slice de UI (sidebar, drawer, modales, diálogo, toast) | Sí | No |
| `src/hooks/useLocalStorage.ts` | 25 | Wrappers `safeGetStorage`/`safeSetStorage` (no es hook React) | No (nombre/ubicación) | Mover a `utils/storage` |
| `src/hooks/useDebouncedValue.ts` | 16 | Hook de debounce genérico | Sí | No |
| `src/hooks/useExport.ts` | 38 | Hook de descarga PDF/PNG con lazy import | Sí | No |
| `src/hooks/useLiveDiagramPreview.ts` | 13 | Hook de actualización debounced del diagrama | Sí | No |
| `src/components/ui/Banner.tsx` | 26 | Alerta contextual | Sí | No |
| `src/components/ui/Button.tsx` | 41 | Primitiva de botón con variantes | Sí | No |
| `src/components/ui/Drawer.tsx` | 84 | Panel lateral con focus trap y Escape | Sí | No |
| `src/components/ui/ErrorBox.tsx` | 19 | Alerta de error accesible | Sí | No |
| `src/components/ui/Input.tsx` | 16 | Input con estado `.input-invalid` | Sí | No |
| `src/components/ui/Modal.tsx` | 92 | Modal accesible con focus trap y Escape | Sí | No |
| `src/components/ui/Select.tsx` | 19 | Select estilizado | Sí | No |
| `src/components/ui/Table.tsx` | 42 | Renderizador de `IterationTable` | Sí | No |
| `src/components/ui/Toast.tsx` | 18 | Notificación efímera | Sí | No |
| `src/components/ui/Toggle.tsx` | 40 | Selector segmentado accesible | Sí | No |
| `src/features/header/Header.tsx` | 68 | Barra superior con menú, contador de historial y reinicio | Sí | No |
| `src/features/sidebar/Sidebar.tsx` | 128 | Buscador y acordeón de los 59 métodos | Sí | No |
| `src/features/method-header/MethodHeader.tsx` | 45 | Título, descripción y acciones Cargar ejemplo / Limpiar | Sí | No |
| `src/features/procedure/ProcedurePanel.tsx` | 63 | Lista de iteraciones, fórmulas y tablas | Sí | No |
| `src/features/result/OutputColumn.tsx` | 11 | Contenedor vertical de procedimiento + resultado | Sí | No |
| `src/features/result/DiagramAndResultPanel.tsx` | 18 | Panel de diagrama + `ResultCard` | Sí | No |
| `src/features/result/ResultCard.tsx` | 44 | Tarjeta de valor óptimo e interpretación | Sí | No |
| `src/features/input-form/InputForm.tsx` | 52 | Contenedor de formulario, `ErrorBox` y botón Calcular | Sí | No |
| `src/features/input-form/FormRouter.tsx` | 36 | Enrutador por `meta.type` | Sí | No |
| `src/features/input-form/PLForm.tsx` | 124 | Formulario de PL/PLE/Binaria | Sí | No |
| `src/features/input-form/ObjectiveSection.tsx` | 59 | Sentido max/min y coeficientes Z | Sí | No |
| `src/features/input-form/ConstraintTable.tsx` | 114 | Tabla editable de restricciones PL | Sí | No |
| `src/features/input-form/TransportForm.tsx` | 102 | Formulario de Transporte/Asignación | Sí | No |
| `src/features/input-form/TransportSizeControls.tsx` | 47 | Selectores m×n de transporte | Sí | No |
| `src/features/input-form/TransportBalanceStatus.tsx` | 49 | Banner de balanceo automático | Sí | No |
| `src/features/input-form/CostMatrixTable.tsx` | 111 | Matriz editable de costos, oferta y demanda | Sí | No |
| `src/features/input-form/NetworkForm.tsx` | 83 | Formulario de Redes (origen/destino + aristas) | Sí | No |
| `src/features/input-form/EdgeTable.tsx` | 104 | Tabla editable de aristas | Sí | No |
| `src/features/input-form/ProjectForm.tsx` | 97 | Formulario de Proyectos PERT/CPM/Crashing | Sí | No |
| `src/features/input-form/ActivityTable.tsx` | 77 | Tabla editable de actividades | Sí | No |
| `src/features/input-form/ActivityRow.tsx` | 125 | Fila editable de actividad | Sí | No |
| `src/features/input-form/NumericForm.tsx` | 149 | Formulario de métodos numéricos/no lineales (en el límite 150) | Sí | Extraer subsección si crece |
| `src/features/diagram/index.ts` | 9 | Barrel de diagramas | Sí | No |
| `src/features/diagram/DiagramView.tsx` | 49 | Router SVG declarativo por `DiagramData.kind` | Sí | No |
| `src/features/diagram/GraphicalDiagram.tsx` | 150 | SVG 2D de región factible (en el límite 150) | Sí | No |
| `src/features/diagram/BnBDiagram.tsx` | 115 | SVG árbol Branch & Bound | Sí | No |
| `src/features/diagram/TransportDiagram.tsx` | 96 | SVG matriz de transporte | Sí | No |
| `src/features/diagram/NetworkDiagram.tsx` | 133 | SVG de red/flujo/ruta/TSP | Sí | No |
| `src/features/diagram/projectDiagrams.ts` | 4 | Re-export de diagramas de proyecto | Sí | Eliminar o consolidar |
| `src/features/diagram/AonDiagram.tsx` | 80 | SVG red AON | Sí | No |
| `src/features/diagram/GanttDiagram.tsx` | 66 | SVG diagrama de Gantt | Sí | No |
| `src/features/diagram/ResourceHistogramDiagram.tsx` | 58 | SVG histograma de recursos | Sí | No |
| `src/features/diagram/CrashingDiagram.tsx` | 51 | SVG curva costo-duración | Sí | No |
| `src/features/export/ExportBar.tsx` | 65 | Botones PDF, PNG y Guardar en historial | Sí | No |
| `src/features/export/exportService.ts` | 224 | Exportación DOM/offscreen con `html2pdf.js` y `html2canvas` | Parcial (DOM + vista React + estilos inline) | Separar template estático + servicio |
| `src/features/history/HistorySuite.tsx` | 18 | Agrupador de Drawer, CompareModal, GlobalDialog y Toast | Sí | No |
| `src/features/history/HistoryDrawer.tsx` | 141 | Drawer lateral de historial (casi en límite 150) | Sí | Extraer filtros/lista si crece con BD |
| `src/features/history/HistoryFilters.tsx` | 61 | Búsqueda y filtros por categoría/método | Sí | No |
| `src/features/history/HistoryActionsBar.tsx` | 37 | Botones Comparar / Vaciar | Sí | No |
| `src/features/history/HistoryItemCard.tsx` | 75 | Tarjeta individual del historial | Sí | No |
| `src/features/history/CompareModal.tsx` | 93 | Modal de comparación lado a lado | Sí | No |
| `src/features/history/GlobalDialog.tsx` | 75 | Diálogo global confirm/prompt | Sí | No |

### `tests/` — Suite de pruebas
| Ruta | Líneas | Responsabilidad actual | ¿Respeta SRP? | ¿Partirse? |
|---|---:|---|---|---|
| `tests/setup.ts` | 1 | Importa `@testing-library/jest-dom/vitest` (roto por falta de `@testing-library/dom`) | Sí | No |
| `tests/solvers/registryAll59.test.ts` | 25 | Smoke test de los 59 métodos | Sí | No |
| `tests/validation/validators.test.ts` | 71 | Tests de validadores por dominio | Sí | No |
| `tests/solvers/metodoGrafico.test.ts` | 44 | Tests de Método Gráfico | Sí | No |
| `tests/solvers/simplex.test.ts` | 27 | Tests de Simplex | Sí | No |
| `tests/solvers/dosFases.test.ts` | 26 | Tests de Dos Fases | Sí | No |
| `tests/solvers/esquinaNoroeste.test.ts` | 34 | Tests de Esquina Noroeste + MODI | Sí | No |
| `tests/solvers/hungaro.test.ts` | 30 | Tests de Método Húngaro | Sí | No |
| `tests/solvers/dijkstra.test.ts` | 41 | Tests de Dijkstra | Sí | No |
| `tests/solvers/bellmanFord.test.ts` | 40 | Tests de Bellman-Ford | Sí | No |
| `tests/solvers/flujoMaximo.test.ts` | 38 | Tests de Flujo Máximo (FF, EK, FM) | Sí | No |
| `tests/solvers/mst.test.ts` | 35 | Tests de MST, Prim y Kruskal | Sí | No |
| `tests/solvers/cpm.test.ts` | 25 | Tests de CPM | Sí | No |
| `tests/solvers/pert.test.ts` | 25 | Tests de PERT | Sí | No |

---

## 2.3 Mapa de Dependencias

```text
src/main.tsx
 └── src/App.tsx
      ├── src/features/header/Header.tsx ──────────────► store/{useMethodStore,useHistoryStore,useUIStore}, components/ui/Button
      ├── src/features/sidebar/Sidebar.tsx ────────────► catalog/{categories,methods}, store/{useMethodStore,useUIStore}, components/ui/Input
      ├── src/features/method-header/MethodHeader.tsx ─► catalog/{categories,methods}, store/{useMethodStore,useUIStore}, components/ui/Button
      ├── src/features/input-form/* ───────────────────► store/{useMethodStore,useUIStore}, hooks/useLiveDiagramPreview, components/ui/*,
      │                                                   domain/types/*, domain/utils/{math,graph}  [sin importar solvers]
      ├── src/features/result/* + procedure/* ─────────► store/useMethodStore, components/ui/{Banner,Table}, features/diagram/*
      ├── src/features/diagram/* ──────────────────────► domain/types/method.types, domain/utils/math
      ├── src/features/export/ExportBar.tsx ───────────► catalog/methods, store/*, hooks/useExport
      │    └── src/hooks/useExport.ts ──(lazy)──► src/features/export/exportService.ts ──► store/useHistoryStore (type), features/diagram
      └── src/features/history/* ──────────────────────► catalog/{categories,methods}, store/*, hooks/useExport, components/ui/*, domain/utils/math

src/store/useMethodStore.ts ──► catalog/methods, domain/{examples,solvers/registry,validation,types}, hooks/useLocalStorage
src/store/useHistoryStore.ts ─► catalog/{categories,methods}, domain/types, hooks/useLocalStorage
src/store/useUIStore.ts ──────► (sin dependencias internas)

src/domain/** ────────────────► SOLO imports internos dentro de src/domain/** (0 React, 0 DOM, 0 store, 0 features)
```

### Hallazgos de acoplamiento y ciclos
1. **Aislamiento de `src/domain/`:** Respetado al 100% — no hay imports hacia React, DOM, `store/`, `features/` ni `catalog/`.
2. **Inversión `store/` ↔ `hooks/` (acoplamiento indebido):** `useMethodStore.ts` y `useHistoryStore.ts` importan `safeGetStorage`/`safeSetStorage` desde `src/hooks/useLocalStorage.ts`, mientras `hooks/useExport.ts` y `hooks/useLiveDiagramPreview.ts` importan de `src/store/*`. No hay ciclo entre archivos individuales, pero sí a nivel de carpetas (`store` ↔ `hooks`).
3. **Acoplamiento UI ↔ `domain/utils` y `components/ui/Table.tsx`:** `features/diagram/*`, `CompareModal.tsx`, `CostMatrixTable.tsx`, `TransportBalanceStatus.tsx` y `NetworkForm.tsx` importan utilidades puras (`fmtNum`, `extractNodes`) directamente de `domain/utils/`. `components/ui/Table.tsx` importa el tipo específico `IterationTable` de `domain/types/method.types.ts`, reduciendo su reutilización como primitiva genérica.
4. **Ciclos directos:** No se detectaron ciclos de importación entre archivos en `src/`.

---

## 2.4 Veredicto

El proyecto se encuentra en estado **arreglable con refactor selectivo (se puede salvar aproximadamente el 75–80% de la estructura y del código base)**. La modularización previa de AI Studio ya resolvió varios problemas típicos del HTML monolítico original (aisló `src/domain/` sin React ni DOM, unificó `tokens.css`, eliminó `innerHTML` y listeners inútiles de `scroll`, implementó Zustand en 3 slices y renderizó los diagramas SVG como JSX); sin embargo, el sistema **no es apto para producción ni pasa sus propias pruebas** porque: (1) el entorno de instalación/test está roto (`ERESOLVE` en `esbuild`, `jsdom` incompatible con Node 22.18 y falta `@testing-library/dom`), (2) ~15–20 solvers contienen lógica simulada/incompleta, topes silenciosos o bugs matemáticos reales (Dantzig-Wolfe, Benders, Gomory/B&C, Stepping Stone, Transbordo, Geométrica, Crashing con rutas paralelas, ciclos en proyectos, Capacidad=0 en redes/transporte, Sensibilidad en minimización, Método Gráfico no acotado y métodos numéricos sin validar convergencia), (3) faltan controles críticos en formularios (capacidades en método 35, variables dinámicas en PL, aristas dirigidas/no dirigidas) y (4) `exportService.ts` usa `createRoot` + `setTimeout` con colores hardcoded y omite las tablas al exportar desde Historial. Con las correcciones de Fase 2, el ajuste arquitectónico de Fase 3, la persistencia en Neon Postgres en Fase 4 y la documentación de Fase 5, la base actual es totalmente recuperable sin reescribir desde cero.
