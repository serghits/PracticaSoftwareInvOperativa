# Informe técnico y guía de estudio de OptiGraf Lab

**Formato:** Markdown (`.md`)  
**Fecha:** 14 de diciembre de 2026  
**Propósito:** documentar la arquitectura, requisitos, tecnologías, módulos, diagramas y flujo de datos del proyecto para facilitar su mantenimiento y estudio.

Este informe describe el código presente en el repositorio. Cuando cambie el código, los nombres de funciones y el número de línea pueden cambiar; los enlaces de archivo siguen siendo la referencia principal.

> Esta guía explica el proyecto por carpetas, módulos, responsabilidades y bloques funcionales. No copia los miles de renglones del código: hacerlo duplicaría el código y se volvería obsoleto rápidamente. Para estudiar cada instrucción ejecutable, sigue el recorrido de lectura y abre el archivo enlazado junto a su explicación.

## 1. ¿Qué hace el sistema?

OptiGraf Lab es una aplicación web para plantear y resolver problemas de Investigación Operativa. Presenta formularios, valida las entradas, ejecuta un solver matemático, muestra resultado y procedimiento, dibuja ciertos modelos y permite guardar, comparar, imprimir y exportar ejercicios.

El catálogo contiene 59 métodos en cinco familias:

| Números | Familia | Métodos |
|---|---|---|
| 1–13 | Programación lineal | Método gráfico, Simplex, Simplex revisado, Dos fases, M grande, Primal, Dual, Dual Simplex, análisis de sensibilidad, análisis paramétrico, teoría de dualidad, Dantzig-Wolfe y Benders |
| 14–26 | Entera y no lineal | PLE, PLE mixta, binaria 0–1, Branch and Bound, planos de corte, Branch and Cut, cuadrática, no lineal, Lagrange, KKT, gradiente, Newton y geométrica |
| 27–36 | Transporte y asignación | Esquina Noroeste, costo mínimo, Vogel, MODI, Stepping Stone, asignación, húngaro, transbordo, transporte con capacidad y transporte desequilibrado |
| 37–52 | Redes y grafos | Ruta más corta, Dijkstra, Bellman-Ford, Floyd-Warshall, MST, Prim, Kruskal, flujo máximo, Ford-Fulkerson, Edmonds-Karp, flujo de costo mínimo, circulación, TSP, cartero chino, VRP y asignación de rutas |
| 53–59 | Proyectos | PERT, CPM, Gantt, PDM, nivelación de recursos, crashing y revisión PERT |

El nombre visible, descripción, identificador de solver y tipo de formulario se mantienen en [`src/catalog/methods.ts`](src/catalog/methods.ts). La categoría de cada método está en [`src/catalog/categories.ts`](src/catalog/categories.ts).

## 2. Requisitos y comandos

### Requisitos

- Node.js **20.19 o superior**, o Node.js **22.12 o superior**. Vite 8 declara esos mínimos; este proyecto se ha trabajado con Node 22.
- npm, para instalar los paquetes definidos en `package.json`.
- Navegador moderno con JavaScript, SVG, `fetch` y almacenamiento local.
- Para guardar historial en PostgreSQL: URL de conexión de Neon definida como `DATABASE_URL` solo en el servidor. Nunca debe llamarse `VITE_DATABASE_URL` ni exponerse al cliente.

### Comandos del proyecto

| Comando | Para qué sirve |
|---|---|
| `npm install` | Instalar dependencias de `package.json`. |
| `npm run dev` | Iniciar Vite para la interfaz. En esta versión usa el puerto 3002. |
| `npm run dev:api` | Iniciar la API de Express en el puerto 3001; requiere `.env.local` y el controlador de Neon instalado. |
| `npm run typecheck` | Revisar tipos TypeScript sin emitir archivos. |
| `npm run lint` | Revisar reglas ESLint. |
| `npm run test` | Ejecutar Vitest. |
| `npm run build` | Crear la versión web optimizada en `dist/`. |
| `npm run start` | En producción, levantar API Express y servir `dist/`. |
| `npm run preview` | Servir `dist/` con el servidor de producción. |

En desarrollo, Vite envía `/api/*` a `http://localhost:3001` mediante el proxy en [`vite.config.ts`](vite.config.ts). Para trabajar solo con la interfaz se ejecuta `npm run dev`. Para probar persistencia se abren dos terminales: `npm run dev:api` y `npm run dev`.

`DATABASE_URL` se lee desde `.env.local` o el entorno del servidor. `.env.local` está ignorado por Git. El servidor crea la tabla `optigraf_history` al arrancar si todavía no existe.

## 3. Tecnologías y razón de uso

| Tecnología | Uso en el proyecto |
|---|---|
| React 19 | Divide la interfaz en componentes que se pueden reutilizar y actualizar cuando cambian los datos. |
| TypeScript | Define los modelos de entrada, resultado, pasos y diagramas. `strict` y `noUncheckedIndexedAccess` ayudan a encontrar accesos potencialmente inválidos. |
| Vite 8 | Servidor de desarrollo, proxy de API y empaquetado de producción. |
| Zustand | Mantiene el estado compartido del método, historial e interfaz sin pasar props por todos los componentes. |
| Tailwind CSS 4 | Construye la mayoría de estilos con clases utilitarias. |
| CSS Custom Properties | Mantiene tokens de color, superficies y tamaños en [`src/styles/tokens.css`](src/styles/tokens.css). |
| Express 4 | Implementa los endpoints `/api/history` y sirve la aplicación en producción. |
| `@neondatabase/serverless` | Envía consultas PostgreSQL a Neon desde el servidor Node. No debe importarse en código que llegue al navegador. |
| dotenv | Carga variables locales desde `.env.local` o `.env` al iniciar el servidor. |
| Vitest | Ejecuta pruebas unitarias de solvers y validadores. |
| ESLint y Prettier | Mantienen reglas de calidad y formato. |
| SVG en React | Dibuja los diagramas con componentes, datos tipados y escalado vectorial. |
| html2pdf.js, html2canvas y jsPDF | Exportan capturas del ejercicio y documentos PDF. Se cargan bajo demanda para no sumar su peso al inicio de la página. |
| Testing Library | Provee utilidades para probar comportamiento de interfaz. |

## 4. Arquitectura general

```mermaid
flowchart TD
  Browser[Usuario / navegador] --> App[React: App.tsx]
  App --> Forms[Formulario según tipo]
  Forms --> Store[Zustand: useMethodStore]
  Store --> Validate[validateInput]
  Validate --> Registry[runSolver / SOLVER_REGISTRY]
  Registry --> Solver[Solver puro del dominio]
  Solver --> Result[SolverResult]
  Result --> View[Tarjeta, procedimiento y diagrama]
  Store --> History[useHistoryStore]
  History --> Local[localStorage: copia local y cola]
  History --> Api[src/services/historyApi.ts]
  Api --> Express[Express: server/index.ts]
  Express --> Neon[Neon PostgreSQL]
  View --> Export[Impresión / PDF / PNG]
```

### Recorrido de un cálculo

1. [`src/main.tsx`](src/main.tsx) encuentra `#root` y monta React.
2. [`src/App.tsx`](src/App.tsx) organiza encabezado, menú, encabezado del método, formulario, salida e historial.
3. [`src/features/sidebar/Sidebar.tsx`](src/features/sidebar/Sidebar.tsx) elige un método del catálogo.
4. [`src/features/method-header/MethodHeader.tsx`](src/features/method-header/MethodHeader.tsx) muestra el método y ejecuta `calculate` al pulsar Calcular.
5. [`src/features/input-form/FormRouter.tsx`](src/features/input-form/FormRouter.tsx) escoge el formulario según `meta.type`.
6. El formulario actualiza `currentInput` en `useMethodStore`.
7. `calculate()` en [`src/store/useMethodStore.ts`](src/store/useMethodStore.ts) encuentra el método, llama `validateInput`, y si es válido ejecuta `runSolver`.
8. [`src/domain/solvers/registry.ts`](src/domain/solvers/registry.ts) relaciona `meta.fn` con el solver real.
9. El solver devuelve un `SolverResult`: éxito/error, valor óptimo, variables, pasos, advertencias y opcionalmente `diagramData`.
10. [`src/features/result/OutputColumn.tsx`](src/features/result/OutputColumn.tsx), `ResultCard`, `ProcedurePanel` y `DiagramView` presentan la respuesta.
11. `MethodHeader` guarda un cálculo exitoso en historial. El store conserva copia local y encola sincronización remota.

### Capas y dependencias

- **`domain/`**: algoritmos y contratos de datos. Debe ser independiente de React, DOM y stores.
- **`catalog/`**: lista de métodos disponibles y sus metadatos.
- **`store/`**: estado de pantalla, método e historial.
- **`features/`**: interfaz organizada por uso del usuario.
- **`components/ui/`**: controles genéricos.
- **`services/` y `server/`**: comunicación HTTP y acceso a base de datos.

## 5. Modelos de datos

### `MethodMeta`

Describe un método: `id`, `catId`, `fn`, `name`, `short`, `type`, `diagram` y descripción. `fn` debe coincidir exactamente con una clave de `SOLVER_REGISTRY`.

### Entradas por familia

Los tipos viven en [`src/domain/types/`](src/domain/types/):

- `PLInput`: objetivo y restricciones lineales.
- `NumericInput`: parámetros de métodos no lineales o numéricos.
- `TransportInput`: costos, oferta, demanda y datos de asignación.
- `NetworkInput`: nodos, aristas, pesos, capacidades, origen y destino.
- `ProjectInput`: actividades, duración, precedencias y recursos.

`AnyMethodInput` es la unión de todas esas entradas. Los formularios hacen que el usuario edite una entrada; los solvers la leen.

### `SolverResult`

Es el contrato común de todos los solvers. `ok` indica éxito. `error` explica un fallo. `optimal` y `optimalFormatted` dan el valor objetivo. `variables` contiene la solución. `iterations` contiene los pasos. `interpretation` explica el resultado. `warnings` presenta limitaciones. `diagramData` es la información que dibuja un componente SVG.

### `DiagramData`

Es una unión discriminada por `kind`. Ejemplos: `grafico`, `bnb`, `transporte`, `redes`, `aon`, `gantt`, `histograma` y `crashing`. `DiagramView` lee `kind` y elige el componente visual correcto.

### `HistoryEntry`

Guarda nombre, fecha, método, entrada, resultado, pasos y diagrama. El navegador mantiene una copia en `localStorage`. La API manda el objeto completo a PostgreSQL en la columna `entry` de tipo `JSONB`; `owner_id` separa sesiones anónimas de navegador y `entry_id` identifica un ejercicio.

## 6. Diagramas del proyecto

### Componentes de diagramación

| Archivo | Dibujo |
|---|---|
| [`GraphicalDiagram.tsx`](src/features/diagram/GraphicalDiagram.tsx) | Restricciones, región factible, vértices y punto óptimo para el método gráfico. |
| [`BnBDiagram.tsx`](src/features/diagram/BnBDiagram.tsx) | Árbol de ramificación: nodos, ramas y estado de cada subproblema. |
| [`TransportDiagram.tsx`](src/features/diagram/TransportDiagram.tsx) | Matriz de costos y cantidades asignadas. |
| [`NetworkDiagram.tsx`](src/features/diagram/NetworkDiagram.tsx) | Grafos, rutas, árboles de expansión y flujos. |
| [`AonDiagram.tsx`](src/features/diagram/AonDiagram.tsx) | Actividades como nodos con precedencias AON. |
| [`GanttDiagram.tsx`](src/features/diagram/GanttDiagram.tsx) | Duraciones de actividades en una línea de tiempo. |
| [`ResourceHistogramDiagram.tsx`](src/features/diagram/ResourceHistogramDiagram.tsx) | Uso de recursos por periodo. |
| [`CrashingDiagram.tsx`](src/features/diagram/CrashingDiagram.tsx) | Relación de costo y duración al comprimir un proyecto. |

### Cómo llega la información al SVG

```mermaid
flowchart LR
  Solver[Solver] --> DD[diagramData tipado]
  DD --> Output[OutputColumn]
  Output --> Dialog[Ventana del diagrama]
  Dialog --> View[DiagramView]
  View --> Switch{data.kind}
  Switch --> Graph[GraphicalDiagram]
  Switch --> Network[NetworkDiagram]
  Switch --> Transport[TransportDiagram]
  Switch --> Project[AON / Gantt / histograma / crashing]
  Switch --> BnB[BnBDiagram]
```

Los diagramas son SVG declarativo: React recibe datos y emite elementos `<svg>`, líneas, círculos, rectángulos, texto y flechas. Esto permite redibujar el gráfico cuando llegan datos nuevos, imprimirlo y escalarlo sin rasterizarlo primero.

## 7. Guía por carpetas y archivos

Las rutas enlazadas son parte de la documentación: abre un archivo y sigue el orden de arriba abajo. En cada archivo, los imports declaran dependencias; los tipos describen los datos; las funciones transforman esos datos; el JSX o el objeto de retorno es la salida.

### Raíz del repositorio

| Archivo/carpeta | Responsabilidad |
|---|---|
| [`package.json`](package.json) | Dependencias y comandos npm. `scripts` define cómo iniciar, compilar y revisar. `dependencies` son paquetes en ejecución; `devDependencies`, herramientas de desarrollo. |
| [`README.md`](README.md) | Resumen rápido, instrucciones y arquitectura en alto nivel. |
| `INFORME_DOCUMENTACION_PROYECTO.md` | Este informe técnico y guía de estudio. |
| [`AUDIT_REPORT.md`](AUDIT_REPORT.md) | Informe previo con inventario y hallazgos de revisión técnica; úsalo como registro, no como sustituto de revisar el código vigente. |
| [`.env.example`](.env.example) | Plantilla sin secretos. Sirve para conocer nombres de variables. |
| [`.gitignore`](.gitignore) | Excluye dependencias, builds, logs y `.env*` reales para no subir secretos. |
| [`index.html`](index.html) | Página HTML inicial: título, fuentes y nodo `<div id="root">` donde React monta la aplicación. |
| [`vite.config.ts`](vite.config.ts) | React/Tailwind para Vite, alias `@`, optimización y proxy `/api` a puerto 3001. |
| [`vitest.config.ts`](vitest.config.ts) | Configuración de entorno y descubrimiento de pruebas Vitest. |
| [`tsconfig.json`](tsconfig.json) | Reglas de compilación y seguridad de tipos. `strict` habilita verificaciones estrictas. |
| [`eslint.config.mjs`](eslint.config.mjs) | Reglas de estilo y problemas comunes de JavaScript/TypeScript/React. |
| [`.prettierrc`](.prettierrc) | Preferencias de formato automático. |
| [`tailwind.config.ts`](tailwind.config.ts) | Mapeo de tokens de diseño a clases Tailwind. |
| [`bun.lock`](bun.lock) | Lockfile de Bun. Fija versiones que resuelve ese gestor; el proyecto documenta comandos npm. |
| [`public/`](public/) | Recursos estáticos servidos tal cual, como favicon. |
| [`server/`](server/) | Backend Express para API, PostgreSQL y servicio de `dist` en producción. |
| [`tests/`](tests/) | Pruebas unitarias de dominio y validación. |

Carpetas generadas o residuales: `node_modules/` contiene paquetes instalados; `dist/` es producto de build y puede regenerarse; `.aistudio/` y `public/assets/aistudio/` contienen artefactos heredados del prototipo y no son la entrada React actual. No edites `node_modules/` o `dist/` para cambiar la aplicación.

### `src/`: entrada y composición

| Archivo | Lectura guiada |
|---|---|
| [`main.tsx`](src/main.tsx) | Importa React, `App` y CSS; busca `root`; crea el root React y renderiza `App` dentro de `StrictMode`. |
| [`App.tsx`](src/App.tsx) | Mantiene referencia al nodo del ejercicio para exportar; inicia la sincronización del historial; compone cabecera, menú, título, formulario, salida e historial. `ejercicio-completo` es el límite de impresión/exportación. |
| [`index.css`](src/index.css) | Importa Tailwind/tokens/fuentes; estilos globales de tablas; estilos de impresión. `@media print` oculta el resto de la página, expone el ejercicio, muestra ambas pestañas, adopta una columna y blanquea fondos/controles. `.export-document` aplica reglas equivalentes a la copia para PDF/PNG. |
| [`styles/tokens.css`](src/styles/tokens.css) | Colores, alturas y anchos globales como variables CSS. |
| [`styles/fonts.css`](src/styles/fonts.css) | Variables de familia tipográfica e iconos. |

### `src/catalog/`: métodos y categorías

| Archivo | Responsabilidad |
|---|---|
| [`categories.ts`](src/catalog/categories.ts) | Define las cinco categorías que aparecen en el menú. |
| [`methods.ts`](src/catalog/methods.ts) | Catálogo de los 59 métodos. Cada objeto conecta id, categoría, texto visible, tipo de entrada, diagrama y `fn` del solver. Agregar un método exige registrarlo también en el registry, ejemplos, validación y pruebas. |

### `src/domain/types/`: contratos de datos

| Archivo | Responsabilidad |
|---|---|
| [`method.types.ts`](src/domain/types/method.types.ts) | Contratos compartidos: MethodMeta, pasos, tablas, resultado, información del diagrama y uniones discriminadas. |
| [`pl.types.ts`](src/domain/types/pl.types.ts) | Forma de un problema de programación lineal/entera. |
| [`numeric.types.ts`](src/domain/types/numeric.types.ts) | Forma de los problemas numéricos y no lineales. |
| [`transport.types.ts`](src/domain/types/transport.types.ts) | Matrices, oferta, demanda y capacidades de transporte. |
| [`network.types.ts`](src/domain/types/network.types.ts) | Nodos y aristas de grafos/redes. |
| [`project.types.ts`](src/domain/types/project.types.ts) | Actividades, precedencias, duración y recursos. |
| [`index.ts`](src/domain/types/index.ts) | Reexporta tipos comunes para imports más cortos. |

### `src/domain/validation/`, `examples/` y `utils/`

| Archivo | Qué estudiar |
|---|---|
| [`validators.ts`](src/domain/validation/validators.ts) | Funciones `validatePL`, `validateTransport`, `validateNetwork`, `validateProject`, `validateNumeric` y `validateInput`. Revisan forma, rangos y coherencia antes del cálculo. Devuelven validez, mensaje y claves inválidas para resaltar controles. |
| [`examples.ts`](src/domain/examples/examples.ts) | `getDefaultInputForMethod` genera ejemplos iniciales según familia/id. Permite abrir un método con datos ilustrativos. |
| [`math.ts`](src/domain/utils/math.ts) | Constantes de tolerancia, redondeo/formato numérico, funciones estadísticas y clonado de datos. |
| [`matrix.ts`](src/domain/utils/matrix.ts) | Operaciones de matrices y vectores, incluyendo inversión por eliminación Gauss-Jordan. Se usan en solvers lineales. |
| [`graph.ts`](src/domain/utils/graph.ts) | Extrae nodos, encuentra componentes/rutas y mantiene estructura Union-Find para grafos. |

### `src/domain/solvers/`: algoritmos puros

El [registry](src/domain/solvers/registry.ts) importa los solvers y declara `SOLVER_REGISTRY`. Los `wrapPL`, `wrapNum`, `wrapTrans`, `wrapNet` y `wrapProj` adaptan el tipo de cada familia al contrato genérico. `runSolver(meta,input)` busca `meta.fn`, ejecuta el solver y devuelve `SolverResult`.

#### Programación lineal (`linear/`)

| Archivo | Papel del solver |
|---|---|
| [`tableauCore.ts`](src/domain/solvers/linear/tableauCore.ts) | Núcleo de tableau/dos fases: normaliza modelo, crea columnas y filas, itera pivotes y arma resultados. |
| [`tableauUtils.ts`](src/domain/solvers/linear/tableauUtils.ts) | Operaciones del tableau: elección de pivote, cocientes, pivoteo y presentación de tabla. |
| [`simplex.ts`](src/domain/solvers/linear/simplex.ts) | Entrada pública para Simplex estándar. |
| [`dosFases.ts`](src/domain/solvers/linear/dosFases.ts) | Entrada para algoritmo de dos fases. |
| [`simplexRevisado.ts`](src/domain/solvers/linear/simplexRevisado.ts) | Variante que actualiza la base e inversa en cada paso. |
| [`mGrande.ts`](src/domain/solvers/linear/mGrande.ts) | Penaliza variables artificiales usando M en la función objetivo. |
| [`metodoGrafico.ts`](src/domain/solvers/linear/metodoGrafico.ts) | Enumera intersecciones factibles para dos variables y prepara `diagramData` gráfico. |
| [`primal.ts`](src/domain/solvers/linear/primal.ts) | Presenta la formulación primal y ejecuta el núcleo lineal. |
| [`dual.ts`](src/domain/solvers/linear/dual.ts) | Construye el dual asociado y reporta variables/precios sombra. |
| [`dualSimplex.ts`](src/domain/solvers/linear/dualSimplex.ts) | Mantiene optimalidad dual mientras corrige factibilidad primal. |
| [`analisisSensibilidad.ts`](src/domain/solvers/linear/analisisSensibilidad.ts) | Calcula rangos/cambios relevantes en coeficientes y lados derechos. |
| [`analisisParametrico.ts`](src/domain/solvers/linear/analisisParametrico.ts) | Evalúa variaciones paramétricas de coeficientes en distintos valores. |
| [`teoriaDualidad.ts`](src/domain/solvers/linear/teoriaDualidad.ts) | Comprueba relaciones entre primal y dual, incluyendo dualidad fuerte. |
| [`dantzigWolfe.ts`](src/domain/solvers/linear/dantzigWolfe.ts) | Solver registrado para descomposición Dantzig-Wolfe. Revisa sus pasos y límites frente al algoritmo completo antes de usarlo para validar modelos complejos. |
| [`benders.ts`](src/domain/solvers/linear/benders.ts) | Solver registrado para descomposición de Benders; inspecciona cómo construye maestro/subproblema y qué criterios de convergencia reporta. |

#### Entera y no lineal (`integer/`)

| Archivo | Papel del solver |
|---|---|
| [`bnbCore.ts`](src/domain/solvers/integer/bnbCore.ts) | Núcleo Branch and Bound: relaja, ramifica, poda, conserva incumbente y produce nodos visuales. |
| [`branchAndBound.ts`](src/domain/solvers/integer/branchAndBound.ts) | Wrapper B&B con datos para el árbol. |
| [`ple.ts`](src/domain/solvers/integer/ple.ts) | Wrapper para programación lineal entera. |
| [`pleMixta.ts`](src/domain/solvers/integer/pleMixta.ts) | Wrapper para variables enteras y continuas. |
| [`binaria01.ts`](src/domain/solvers/integer/binaria01.ts) | Wrapper para variables 0–1. |
| [`planosCorte.ts`](src/domain/solvers/integer/planosCorte.ts) | Entrada del método de planos de corte. Comprueba que los cortes se agreguen realmente al modelo y no sean solo texto de procedimiento. |
| [`branchAndCut.ts`](src/domain/solvers/integer/branchAndCut.ts) | Combina cortes y ramificación. |
| [`numericCore.ts`](src/domain/solvers/integer/numericCore.ts) | Funciones matemáticas compartidas y análisis de expresiones de dos variables. |
| [`cuadratica.ts`](src/domain/solvers/integer/cuadratica.ts) | Resolución de condiciones de problemas cuadráticos/KKT. |
| [`noLineal.ts`](src/domain/solvers/integer/noLineal.ts) | Iteraciones de penalización para problema no lineal. |
| [`lagrange.ts`](src/domain/solvers/integer/lagrange.ts) | Multiplicadores de Lagrange y sistema asociado. |
| [`kkt.ts`](src/domain/solvers/integer/kkt.ts) | Condiciones Karush-Kuhn-Tucker. |
| [`gradiente.ts`](src/domain/solvers/integer/gradiente.ts) | Búsqueda iterativa por gradiente. |
| [`newton.ts`](src/domain/solvers/integer/newton.ts) | Método de Newton basado en gradiente y Hessiana. |
| [`geometrica.ts`](src/domain/solvers/integer/geometrica.ts) | Solver geométrico para la formulación que recibe. Verifica precondiciones y que la salida corresponda a la entrada. |

#### Transporte (`transport/`)

| Archivo | Papel del solver |
|---|---|
| [`transportCore.ts`](src/domain/solvers/transport/transportCore.ts) | Construcción inicial de asignaciones, Vogel y optimización MODI. |
| [`transportUtils.ts`](src/domain/solvers/transport/transportUtils.ts) | Costo, ciclos cerrados y formato de tablas de transporte. |
| [`esquinaNoroeste.ts`](src/domain/solvers/transport/esquinaNoroeste.ts) | Asigna oferta y demanda empezando por la esquina superior izquierda. |
| [`costoMinimo.ts`](src/domain/solvers/transport/costoMinimo.ts) | Asigna iterativamente a celdas de menor costo. |
| [`vogel.ts`](src/domain/solvers/transport/vogel.ts) | Wrapper de la inicialización de Vogel. |
| [`modi.ts`](src/domain/solvers/transport/modi.ts) | Inicialización más optimización MODI. |
| [`steppingStone.ts`](src/domain/solvers/transport/steppingStone.ts) | Entrada para Stepping Stone. Compara ciclos y costos de oportunidad con MODI. |
| [`hungarianCore.ts`](src/domain/solvers/transport/hungarianCore.ts) | Pasos centrales del algoritmo húngaro. |
| [`hungaro.ts`](src/domain/solvers/transport/hungaro.ts) | Wrapper del algoritmo húngaro. |
| [`asignacion.ts`](src/domain/solvers/transport/asignacion.ts) | Wrapper del problema de asignación. |
| [`transbordo.ts`](src/domain/solvers/transport/transbordo.ts) | Entrada para modelos con nodos de transbordo. |
| [`transporteCapacidad.ts`](src/domain/solvers/transport/transporteCapacidad.ts) | Asignación sujeta a capacidades de rutas. |
| [`transporteDesequilibrado.ts`](src/domain/solvers/transport/transporteDesequilibrado.ts) | Equilibra oferta y demanda con un origen/destino ficticio y resuelve. |

#### Redes (`network/`)

| Archivo | Papel del solver |
|---|---|
| [`dijkstra.ts`](src/domain/solvers/network/dijkstra.ts) | Wrapper Dijkstra y revisión de pesos no negativos. |
| [`rutaMasCorta.ts`](src/domain/solvers/network/rutaMasCorta.ts) | Ruta entre origen y destino y recuperación de predecesores. |
| [`bellmanFord.ts`](src/domain/solvers/network/bellmanFord.ts) | Distancias con pesos negativos y detección de ciclos negativos. |
| [`floydWarshall.ts`](src/domain/solvers/network/floydWarshall.ts) | Distancias mínimas de todos los pares. |
| [`mst.ts`](src/domain/solvers/network/mst.ts) | Wrapper del árbol mínimo. |
| [`prim.ts`](src/domain/solvers/network/prim.ts) | Árbol de expansión mínima por crecimiento desde un nodo. |
| [`kruskal.ts`](src/domain/solvers/network/kruskal.ts) | Árbol mínimo ordenando aristas y evitando ciclos. |
| [`flujoMaximo.ts`](src/domain/solvers/network/flujoMaximo.ts) | Wrapper de flujo máximo. |
| [`fordFulkerson.ts`](src/domain/solvers/network/fordFulkerson.ts) | Núcleo aumentante de flujo y visualización de capacidades/flujos. |
| [`edmondsKarp.ts`](src/domain/solvers/network/edmondsKarp.ts) | Variante de flujo máximo que elige caminos con BFS. |
| [`flujoCostoMinimo.ts`](src/domain/solvers/network/flujoCostoMinimo.ts) | Aumenta flujo buscando caminos de menor costo. |
| [`circulacion.ts`](src/domain/solvers/network/circulacion.ts) | Entrada para problema de circulación. Comprueba balances y cotas que exige el modelo. |
| [`tsp.ts`](src/domain/solvers/network/tsp.ts) | Heurística para ruta del viajante, con mejoras locales. |
| [`carteroChino.ts`](src/domain/solvers/network/carteroChino.ts) | Construye recorrido que cubre aristas de una red. |
| [`vrp.ts`](src/domain/solvers/network/vrp.ts) | Heurística de ruteo de vehículos. |
| [`asignacionRutas.ts`](src/domain/solvers/network/asignacionRutas.ts) | Búsqueda de rutas y evaluación de alternativas. |

#### Proyectos (`project/`)

| Archivo | Papel del solver |
|---|---|
| [`projectCore.ts`](src/domain/solvers/project/projectCore.ts) | Precedencias, orden topológico, tiempos tempranos/tardíos, holguras y duración. |
| [`cpm.ts`](src/domain/solvers/project/cpm.ts) | Ruta crítica determinista. |
| [`pert.ts`](src/domain/solvers/project/pert.ts) | Duración esperada y variabilidad PERT. |
| [`pdm.ts`](src/domain/solvers/project/pdm.ts) | Relaciones de precedencia PDM. |
| [`gantt.ts`](src/domain/solvers/project/gantt.ts) | Datos de calendario para el Gantt. |
| [`nivelacionRecursos.ts`](src/domain/solvers/project/nivelacionRecursos.ts) | Ajuste de inicio de actividades para distribuir recursos. |
| [`crashing.ts`](src/domain/solvers/project/crashing.ts) | Compresión de duración y costo incremental. |
| [`revisionPert.ts`](src/domain/solvers/project/revisionPert.ts) | Probabilidad de cumplir una fecha usando una aproximación normal. |

### `src/store/`: estado global

| Archivo | Estado que controla |
|---|---|
| [`useMethodStore.ts`](src/store/useMethodStore.ts) | Método seleccionado, entrada, validación, resultado, edición, ejemplo, limpiar y cálculo. Aprende `selectMethod`, `updateInput`, `calculate` y `resetAll`. |
| [`useHistoryStore.ts`](src/store/useHistoryStore.ts) | Lista de ejercicios, filtros, comparación, renombrado/eliminación y sincronización remota. Aprende `addEntry`, `removeEntry`, `clearAll` y `syncWithDatabase`. |
| [`useUIStore.ts`](src/store/useUIStore.ts) | Menú, drawer, modal, diálogo y notificaciones. |

### `src/services/` y `server/`: persistencia PostgreSQL

| Archivo | Qué hace |
|---|---|
| [`historyApi.ts`](src/services/historyApi.ts) | Cliente del navegador. Envía `fetch` a `/api/history`; guarda operaciones fallidas en una cola local para reintentarlas en orden. No contiene contraseña de base de datos. |
| [`server/index.ts`](server/index.ts) | Servidor Express. Lee `DATABASE_URL`, crea cliente Neon, crea tabla si falta y valida/atiende salud, lectura, escritura, renombrado, borrado y vaciado de historial. También sirve Vite en modo integrado o `dist` en producción. |

### `src/hooks/`: lógica reutilizable ligada al ciclo React

| Archivo | Función |
|---|---|
| [`useDebouncedValue.ts`](src/hooks/useDebouncedValue.ts) | Retrasa una actualización hasta que deja de cambiar el valor; útil para búsqueda. |
| [`useLiveDiagramPreview.ts`](src/hooks/useLiveDiagramPreview.ts) | Actualiza la vista previa con espera corta, evitando calcular en cada tecla. |
| [`useLocalStorage.ts`](src/hooks/useLocalStorage.ts) | Lectura/escritura/eliminación protegida; usa memoria de respaldo si el navegador bloquea almacenamiento. |
| [`useExport.ts`](src/hooks/useExport.ts) | Estado `exporting`, carga diferida del servicio y mensajes de éxito/error para PDF y PNG. |

### `src/features/`: vistas por objetivo del usuario

| Carpeta | Archivos y responsabilidad |
|---|---|
| `header/` | [`Header.tsx`](src/features/header/Header.tsx): marca, abrir/cerrar menú, historial y reinicio. |
| `sidebar/` | [`Sidebar.tsx`](src/features/sidebar/Sidebar.tsx): busca métodos, pliega categorías y cambia método. |
| `method-header/` | [`MethodHeader.tsx`](src/features/method-header/MethodHeader.tsx): título, descripción, Calcular, Cargar ejemplo y Limpiar. |
| `input-form/` | [`InputForm.tsx`](src/features/input-form/InputForm.tsx) prepara sección/validación. [`FormRouter.tsx`](src/features/input-form/FormRouter.tsx) elige formulario. Los restantes editan PL, transporte, red, proyecto, números, restricciones, actividades, costos, aristas y tamaños. |
| `procedure/` | [`ProcedurePanel.tsx`](src/features/procedure/ProcedurePanel.tsx) recorre `iterations` y dibuja descripción, fórmula y tabla. |
| `result/` | [`ResultCard.tsx`](src/features/result/ResultCard.tsx) presenta objetivo/variables; [`OutputColumn.tsx`](src/features/result/OutputColumn.tsx) organiza pestañas y ventana del diagrama; `DiagramAndResultPanel.tsx` es un panel anterior/de soporte. |
| `diagram/` | [`DiagramView.tsx`](src/features/diagram/DiagramView.tsx) enrutador de diagramas. Los SVG especializados están descritos en la sección de diagramas. `index.ts` y `projectDiagrams.ts` reexportan componentes. |
| `history/` | `HistorySuite.tsx` compone la suite; `HistoryDrawer.tsx` lista ejercicios; `HistoryItemCard.tsx` muestra acciones; `HistoryFilters.tsx` filtra; `HistoryActionsBar.tsx` compara/vacía; `CompareModal.tsx` compara dos; `GlobalDialog.tsx` presenta confirmación/renombrado. |
| `export/` | [`ExportBar.tsx`](src/features/export/ExportBar.tsx) botones PDF/PNG/impresión/guardar. [`exportService.ts`](src/features/export/exportService.ts) clona solo `#ejercicio-completo`, copia valores actuales, elimina controles, muestra paneles de procedimiento y entrega el resultado a html2pdf/html2canvas. |

#### Inventario completo de formularios

| Archivo | Explicación |
|---|---|
| [`FormRouter.tsx`](src/features/input-form/FormRouter.tsx) | Discrimina el formulario según `MethodMeta.type`. |
| [`InputForm.tsx`](src/features/input-form/InputForm.tsx) | Contenedor de entrada, errores y preview en vivo. |
| [`PLForm.tsx`](src/features/input-form/PLForm.tsx) | Ensambla objetivo y restricciones de PL/PLE. |
| [`ObjectiveSection.tsx`](src/features/input-form/ObjectiveSection.tsx) | Edita sentido max/min y coeficientes del objetivo. |
| [`ConstraintTable.tsx`](src/features/input-form/ConstraintTable.tsx) | Agrega, edita y elimina restricciones y coeficientes. |
| [`TransportForm.tsx`](src/features/input-form/TransportForm.tsx) | Ensambla datos de transporte/asignación. |
| [`TransportSizeControls.tsx`](src/features/input-form/TransportSizeControls.tsx) | Cambia número de orígenes/destinos y redimensiona matrices. |
| [`TransportBalanceStatus.tsx`](src/features/input-form/TransportBalanceStatus.tsx) | Indica si oferta y demanda están equilibradas y ofrece balance automático. |
| [`CostMatrixTable.tsx`](src/features/input-form/CostMatrixTable.tsx) | Edita matriz de costos, oferta, demanda y datos por ruta. |
| [`NetworkForm.tsx`](src/features/input-form/NetworkForm.tsx) | Configura origen/destino y red de aristas. |
| [`EdgeTable.tsx`](src/features/input-form/EdgeTable.tsx) | Edita extremos, peso y capacidad de cada arista. |
| [`ProjectForm.tsx`](src/features/input-form/ProjectForm.tsx) | Contenedor de actividades y parámetros del proyecto. |
| [`ActivityTable.tsx`](src/features/input-form/ActivityTable.tsx) | Lista actividades y controles de alta. |
| [`ActivityRow.tsx`](src/features/input-form/ActivityRow.tsx) | Edita una actividad, sus duraciones, precedencias y recursos. |
| [`NumericForm.tsx`](src/features/input-form/NumericForm.tsx) | Campos de los métodos numéricos y no lineales. |

#### Inventario completo de pruebas

- `tests/setup.ts`: configura extensiones de pruebas.
- `tests/validation/validators.test.ts`: reglas de validación.
- `tests/solvers/registryAll59.test.ts`: recorrido básico del catálogo entero.
- `tests/solvers/simplex.test.ts`, `dosFases.test.ts`, `metodoGrafico.test.ts`: programación lineal.
- `tests/solvers/esquinaNoroeste.test.ts`, `hungaro.test.ts`: transporte y asignación.
- `tests/solvers/dijkstra.test.ts`, `bellmanFord.test.ts`, `flujoMaximo.test.ts`, `mst.test.ts`: redes.
- `tests/solvers/cpm.test.ts`, `pert.test.ts`: proyectos.

### `src/components/ui/`: controles compartidos

| Archivo | Responsabilidad |
|---|---|
| [`Button.tsx`](src/components/ui/Button.tsx) | Variantes de botón y tamaño uniforme. |
| [`Input.tsx`](src/components/ui/Input.tsx) | Campo de entrada reutilizable. |
| [`Select.tsx`](src/components/ui/Select.tsx) | Selector reutilizable. |
| [`Toggle.tsx`](src/components/ui/Toggle.tsx) | Selector de opciones binarias/segmentadas. |
| [`Table.tsx`](src/components/ui/Table.tsx) | Presentación uniforme de una tabla de iteración. |
| [`Modal.tsx`](src/components/ui/Modal.tsx) | Ventana accesible, Escape y control de foco. |
| [`Drawer.tsx`](src/components/ui/Drawer.tsx) | Panel lateral accesible. |
| [`Toast.tsx`](src/components/ui/Toast.tsx) | Notificación breve. |
| [`ErrorBox.tsx`](src/components/ui/ErrorBox.tsx) | Muestra errores de validación/cálculo. |
| [`Banner.tsx`](src/components/ui/Banner.tsx) | Mensaje informativo/advertencia. |

## 8. Servidor, rutas API y base de datos

### API disponible

| Método HTTP | Ruta | Efecto |
|---|---|---|
| GET | `/api/health` | Consulta `SELECT 1`; informa estado de PostgreSQL. |
| GET | `/api/history` | Devuelve ejercicios asociados a la cookie anónima del navegador. |
| POST | `/api/history` | Inserta o actualiza un ejercicio por `(owner_id, entry_id)`. |
| PATCH | `/api/history/:id` | Cambia el nombre del ejercicio. |
| DELETE | `/api/history/:id` | Elimina un ejercicio de la sesión actual. |
| DELETE | `/api/history` | Vacía el historial de esa sesión. |

La tabla almacena `owner_id UUID`, `entry_id TEXT`, `entry JSONB`, `created_at` y `updated_at`. La clave primaria compuesta impide duplicar el mismo ejercicio dentro de una sesión.

La cookie `optigraf_session` crea una identidad anónima por navegador. No hay cuentas, recuperación de contraseña ni sincronización autenticada entre dispositivos. Si la cookie se borra, el cliente crea otra sesión y el historial remoto anterior no se identifica automáticamente.

### Sincronización paso a paso

1. El store comienza con copia local leída de `optigraf_historial`.
2. `App` llama `syncWithDatabase()` al montarse.
3. `historyApi.list()` intenta vaciar primero la cola `optigraf_historial_pendiente`.
4. Las operaciones `save`, `rename`, `remove` y `clear` se envían al API en orden.
5. Se descargan ejercicios del servidor y se combinan con los que solo existen en el navegador.
6. El store vuelve a persistir la combinación localmente.
7. Si el API no responde, la aplicación conserva los cambios localmente y los reintenta al sincronizar después.

## 9. Impresión y exportación

El área `#ejercicio-completo` delimita los datos del método, el formulario y la salida. El menú, encabezado global e historial quedan fuera de este nodo.

- Ctrl+P llama al navegador. La regla `@media print` deja visible solo `#ejercicio-completo`, cambia a una columna, muestra ambas pestañas y el diagrama imprimible, elimina botones y oculta elementos con `.no-export`.
- PDF/PNG clonan ese nodo. `buildClonedNode` elimina `.no-export` y botones, quita `hidden` de los paneles y copia valores vigentes de `input`, `select` y `textarea`.
- Los estilos `.export-document` blanquean fondos oscuros para que texto y tablas salgan legibles en papel.
- La ventana interactiva del diagrama se excluye; una copia estática `print-only` se incluye cuando el solver generó `diagramData`.

## 10. Pruebas y qué comprueba cada grupo

| Prueba | Qué comprueba |
|---|---|
| `tests/solvers/registryAll59.test.ts` | Que los 59 métodos tengan ruta de ejecución y devuelvan resultados en sus ejemplos. Es una prueba de humo, no prueba optimalidad para cada algoritmo. |
| `tests/solvers/simplex.test.ts`, `dosFases.test.ts`, `metodoGrafico.test.ts` | Casos representativos de programación lineal. |
| `tests/solvers/esquinaNoroeste.test.ts`, `hungaro.test.ts` | Casos de transporte/asignación. |
| `tests/solvers/dijkstra.test.ts`, `bellmanFord.test.ts`, `flujoMaximo.test.ts`, `mst.test.ts` | Caminos, pesos negativos, flujo y árbol de expansión. |
| `tests/solvers/cpm.test.ts`, `pert.test.ts` | Cálculos de gestión de proyectos. |
| `tests/validation/validators.test.ts` | Entradas válidas e inválidas por familia. |
| `tests/setup.ts` | Configuración común de Testing Library/Vitest. |

Para entender un fallo, primero lee el test que lo reproduce, luego el validador, el solver, y por último el formato de salida. Añade casos que cubran resultados calculados a mano, entradas límite, problemas imposibles y modelos desconectados.

## 11. Cómo leer un archivo, bloque por bloque

1. **Imports:** identifica qué contratos y helpers reutiliza. Si un solver importa UI/React, la separación del dominio se rompió.
2. **Tipos y constantes:** aclaran entradas permitidas, precisión numérica y límites del algoritmo.
3. **Funciones auxiliares:** pequeñas operaciones reutilizadas por la función principal.
4. **Función `solve...`:** lee primero su firma; observa validaciones, algoritmo, armado de pasos y campos que devuelve.
5. **Errores y bordes:** revisa entradas vacías, valores negativos, matrices irregulares, desconexión y no convergencia.
6. **Procedimiento:** cada objeto `IterationStep` debe describir un paso real, no solo un texto decorativo.
7. **`diagramData`:** confirma que el objeto corresponde al tipo discriminado y contiene todos los campos que espera el SVG.
8. **Tests:** usa una entrada pequeña y calcula manualmente lo esperado.

### Mapa de líneas para el recorrido principal

Los rangos de esta tabla corresponden a la versión descrita arriba. Son una guía para saltar entre bloques; al editar archivos, los números pueden desplazarse.

| Archivo y líneas | Qué ocurre en ese bloque |
|---|---|
| [`src/main.tsx`](src/main.tsx), 1–4 | Importa React, `createRoot`, `App` y el CSS global. |
| `src/main.tsx`, 6–9 | Encuentra el elemento HTML `root` y monta la aplicación bajo `StrictMode`. El `!` declara al compilador que el elemento existe en `index.html`. |
| [`src/App.tsx`](src/App.tsx), 1–11 | Importa vistas/stores; crea `captureRef`; obtiene el estado del menú; dispara sincronización remota cuando monta. |
| `src/App.tsx`, 13–25 | Renderiza marco, header, menú y contenido principal. El margen cambia con `sidebarOpen`. |
| `src/App.tsx`, 26–39 | Define `#ejercicio-completo`, que agrupa título, entrada y salida; `ExportBar` recibe la referencia. `HistorySuite` se mantiene fuera del área exportable. |
| [`src/domain/validation/validators.ts`](src/domain/validation/validators.ts), 16–45 | Valida objetivos/restricciones lineales y arma errores/campos inválidos. |
| `validators.ts`, 46–77 | Valida forma de matrices, oferta, demanda y condiciones de transporte. |
| `validators.ts`, 78–118 | Valida nodos, aristas, origen/destino y los requisitos del método de red. |
| `validators.ts`, 119–150 | Revisa actividades, duración y campos de proyecto. |
| `validators.ts`, 151–179 | Revisa entradas numéricas y errores de rango/valores. |
| `validators.ts`, 180 en adelante | `validateInput` elige el validador familiar usando `meta.type`. |
| [`src/domain/solvers/registry.ts`](src/domain/solvers/registry.ts), 1–70 | Imports de funciones solver y tipos. El nombre importado conecta código real con una clave posterior. |
| `registry.ts`, 72–88 | `wrapPL`, `wrapNum`, `wrapTrans`, `wrapNet`, `wrapProj` adaptan las firmas de cada familia. |
| `registry.ts`, 90–158 | `SOLVER_REGISTRY`: diccionario de `meta.fn` a solver adaptado. Si se agrega método y falta aquí, no se ejecuta. |
| `registry.ts`, 159–165 | `runSolver` busca la clave; si falta, devuelve error; si está, delega al solver. |
| [`src/store/useMethodStore.ts`](src/store/useMethodStore.ts), 1–21 | Imports, key de almacenamiento y selección inicial del método guardado. |
| `useMethodStore.ts`, 24–38 | Interfaz `MethodState`: documenta estado y acciones del store. |
| `useMethodStore.ts`, 40–47 | Calcula estado inicial: método, ejemplo y resultado inicial. |
| `useMethodStore.ts`, 48–78 | `selectMethod`: graba selección, carga datos y resultado personalizado o reinicia el método con su ejemplo. |
| `useMethodStore.ts`, 79–104 | `updateInput` marca resultado obsoleto; `updateLiveDiagram` valida y obtiene preview. |
| `useMethodStore.ts`, 105–117 | `loadExample` recupera entrada de ejemplo y vuelve a resolverla. |
| `useMethodStore.ts`, 118–164 | `clearInputs` pone en cero campos de acuerdo con familia. |
| `useMethodStore.ts`, 165–194 | `calculate` valida, ejecuta solver, maneja errores y actualiza el resultado. |
| `useMethodStore.ts`, 195 en adelante | `resetAll` vuelve al ejemplo del método actual. |
| [`src/features/input-form/FormRouter.tsx`](src/features/input-form/FormRouter.tsx), 1–20 | Tipos y props requeridos por el enrutador. |
| `FormRouter.tsx`, 22–35 | Ramas `switch`/condicionales para escoger un formulario; los `as` expresan al compilador qué miembro de la unión se espera. |
| [`src/features/result/OutputColumn.tsx`](src/features/result/OutputColumn.tsx), 1–15 | Importa tarjeta, procedimiento, modal, diagrama y prepara pestaña/estado. |
| `OutputColumn.tsx`, 16–55 aprox. | Presenta el resumen y controles de pestaña. |
| `OutputColumn.tsx`, 56–105 aprox. | Paneles, preview imprimible del gráfico y ventana interactiva del diagrama. |
| [`src/features/procedure/ProcedurePanel.tsx`](src/features/procedure/ProcedurePanel.tsx), 5–9 | Lee resultado, obsolescencia y arreglo de pasos desde Zustand. |
| `ProcedurePanel.tsx`, 10 en adelante | Recorre pasos y muestra título, descripción, fórmula y tabla. |
| [`src/features/diagram/DiagramView.tsx`](src/features/diagram/DiagramView.tsx), 1–12 | Importa tipo y cada diagrama concreto. |
| `DiagramView.tsx`, 13–15 | Acepta `DiagramData`; devuelve `null` si no hay datos. |
| `DiagramView.tsx`, 16 en adelante | Inspecciona `data.kind` y pasa propiedades correspondientes al SVG correcto. |
| [`src/store/useHistoryStore.ts`](src/store/useHistoryStore.ts), 14–50 | Define clave, forma de `HistoryEntry` y contrato `HistoryState`. |
| `useHistoryStore.ts`, 53–72 | Fecha actual, carga inicial y guardado local. |
| `useHistoryStore.ts`, 74–150 | Inicializa Zustand y define alta, renombrado, borrado, filtros y comparación. |
| `useHistoryStore.ts`, 153–169 | Sincroniza con API y combina datos remotos/locales. |
| [`src/services/historyApi.ts`](src/services/historyApi.ts), 4–38 | Tipos de operación pendientes, validación y persistencia de cola local. |
| `historyApi.ts`, 40–79 | `request` hace fetch seguro; `sendOperation` traduce cada operación a endpoint HTTP. |
| `historyApi.ts`, 81–103 | `flushPending` vacía operaciones en secuencia; `enqueue` agrega y dispara reintento. |
| `historyApi.ts`, 105 en adelante | Expone `list`, `save`, `rename`, `remove` y `clear` al store. |
| [`server/index.ts`](server/index.ts), 1–23 | Carga entorno, inicializa Neon/Express, define cookie, UUID y middleware JSON. |
| `server/index.ts`, 25–42 | `ownerIdFor` lee cookie; si no existe, crea UUID y cookie HttpOnly. |
| `server/index.ts`, 44–59 | `isHistoryEntry` valida estructura básica del cuerpo antes de guardarlo. |
| `server/index.ts`, 61–83 | Health check y lectura de historial con SQL parametrizado. |
| `server/index.ts`, 85–106 | Inserción/upsert de ejercicio. |
| `server/index.ts`, 108–150 | Renombrado y eliminación individual o total. |
| `server/index.ts`, 152–180 | Crea tabla, sirve frontend o Vite integrado, y abre el puerto configurado. |
| [`src/features/export/exportService.ts`](src/features/export/exportService.ts), 6–37 | Sello de fecha y copia de valores actuales de controles al clon DOM. |
| `exportService.ts`, 39–67 | Clona exclusivamente el área de ejercicio; retira controles y agrega cabecera blanca. |
| `exportService.ts`, 69–160 | `HistoryPrintView` arma un documento desde una entrada guardada. |
| `exportService.ts`, 162–178 | Monta temporalmente el documento de historial y define su limpieza. |
| `exportService.ts`, 180–218 | `exportElementToPdf`: carga bibliotecas bajo demanda y descarga PDF; `finally` limpia recursos. |
| `exportService.ts`, 220 en adelante | `exportElementToPng`: hace canvas, crea enlace de descarga y limpia el clon. |

### Orden de lectura recomendado

1. [`src/domain/types/method.types.ts`](src/domain/types/method.types.ts) — contratos de salida.
2. [`src/catalog/methods.ts`](src/catalog/methods.ts) — catálogo e identificadores.
3. [`src/domain/examples/examples.ts`](src/domain/examples/examples.ts) — entradas de ejemplo.
4. [`src/domain/validation/validators.ts`](src/domain/validation/validators.ts) — reglas de entrada.
5. [`src/domain/solvers/registry.ts`](src/domain/solvers/registry.ts) — conexión método → solver.
6. [`src/store/useMethodStore.ts`](src/store/useMethodStore.ts) — ejecución del cálculo.
7. [`src/features/input-form/FormRouter.tsx`](src/features/input-form/FormRouter.tsx) y una forma concreta — datos editables.
8. [`src/features/result/OutputColumn.tsx`](src/features/result/OutputColumn.tsx) y [`ProcedurePanel.tsx`](src/features/procedure/ProcedurePanel.tsx) — presentación.
9. [`src/features/diagram/DiagramView.tsx`](src/features/diagram/DiagramView.tsx) — renderizado por tipo.
10. [`src/store/useHistoryStore.ts`](src/store/useHistoryStore.ts), [`src/services/historyApi.ts`](src/services/historyApi.ts) y [`server/index.ts`](server/index.ts) — persistencia.
11. [`src/features/export/exportService.ts`](src/features/export/exportService.ts) — clonación e impresión/exportación.
12. Una prueba unitaria — validación del resultado.

## 12. Mapa de una corrección típica

Si se agrega una variable a un formulario:

1. Cambiar el tipo de entrada en `domain/types/`.
2. Actualizar el valor inicial en `domain/examples/`.
3. Añadir las reglas en `domain/validation/`.
4. Adaptar el formulario de `features/input-form/`.
5. Adaptar el solver y sus pasos en `domain/solvers/`.
6. Adaptar `diagramData` y el dibujo si el nuevo dato se visualiza.
7. Añadir una prueba pequeña del caso.

Si se agrega un método completo, además:

1. Escribir solver puro `solveNombre(input): SolverResult`.
2. Registrar la función en `SOLVER_REGISTRY`.
3. Agregar `MethodMeta` a `METHODS`, apuntando a la clave correcta.
4. Asegurar que el tipo y router de formulario correspondan.
5. Añadir ejemplo y validar entradas propias.
6. Añadir prueba unitaria y confirmar su caso matemático esperado.

## 13. Límites importantes al interpretar resultados

El hecho de que un método aparezca en el catálogo o que el smoke test lo ejecute no demuestra por sí solo que implemente toda la teoría o encuentre el óptimo para cualquier instancia. Hay métodos heurísticos, algoritmos acotados y wrappers; el nivel de garantía depende del solver. Para uso académico, inspecciona algoritmo, criterios de parada, factibilidad, tolerancias, límites de iteraciones y casos de prueba. El `AUDIT_REPORT.md` existente recoge puntos a revisar de la línea base.

## 14. Glosario corto

| Término | Significado en este proyecto |
|---|---|
| Solver | Función que recibe un modelo y calcula una respuesta. |
| Registry | Tabla que enlaza el nombre de función del catálogo con el solver. |
| IterationStep | Paso narrado del cálculo, con fórmula/tabla opcional. |
| DiagramData | Datos serializables que consume el renderer SVG. |
| Store | Estado compartido de React gestionado por Zustand. |
| Heurística | Algoritmo que busca una solución práctica, pero puede no garantizar óptimo global. |
| Relajación | Modelo más fácil que elimina temporalmente restricciones, por ejemplo integridad. |
| Holgura | Diferencia entre capacidad disponible y recurso usado; en proyectos mide margen de una actividad. |
| `EPS` | Tolerancia para comparar números de punto flotante sin exigir igualdad exacta. |
| JSONB | Tipo PostgreSQL que guarda documentos JSON consultables. |

## 15. Adaptación a distintos tamaños de pantalla

La interfaz usa un diseño fluido para teléfonos estrechos, tabletas, portátiles y monitores. En pantallas de ancho reducido, el ejercicio y sus formularios se muestran en una columna; en escritorio, la cuadrícula permite ver entrada y resultado lado a lado. El documento HTML incluye el `viewport` para usar el ancho real del dispositivo.

Los estilos compartidos están en [`src/index.css`](src/index.css). Las reglas responsive:

- Mantienen en `min-width: 0` las columnas y contenedores flexibles para que títulos y textos largos puedan ajustarse.
- Reducen el encabezado, el espaciado y el tamaño del panel lateral en pantallas de hasta 640 px.
- Compactan la marca y los botones del encabezado para anchos de hasta 360 px y hasta 240 px, conservando controles con `aria-label`.
- Ajustan el alto de la barra para pantallas apaisadas con poca altura y respetan las zonas seguras (`safe-area`) de dispositivos con recortes o bordes curvos.
- Permiten desplazamiento horizontal dentro de tablas y matrices anchas, sin desplazar toda la página.
- Conservan botones amplios para interacción táctil y limitan los diálogos al alto visible del dispositivo.

Puntos de entrada del diseño: [`src/App.tsx`](src/App.tsx) organiza la cuadrícula principal; [`src/features/header/Header.tsx`](src/features/header/Header.tsx) presenta el menú y controles globales; [`src/features/method-header/MethodHeader.tsx`](src/features/method-header/MethodHeader.tsx) distribuye título y acciones; [`src/features/sidebar/Sidebar.tsx`](src/features/sidebar/Sidebar.tsx) contiene el catálogo plegable; [`src/components/ui/Modal.tsx`](src/components/ui/Modal.tsx) limita los diagramas y ventanas al espacio visible.

La adaptación incluye vistas muy angostas, como las de relojes Android, para consultar el ejercicio y alcanzar sus controles con desplazamiento vertical. Una matriz matemática necesita conservar sus columnas para seguir siendo legible; por eso puede desplazarse horizontalmente dentro de su propio contenedor. El navegador, el fabricante del reloj y el teclado/tamaño de letra del sistema también determinan el espacio real disponible. No se ha creado una aplicación nativa Wear OS ni se garantiza que una matriz extensa quepa completa en una pantalla circular; la versión web adapta el contenido a las dimensiones que informa el navegador.
