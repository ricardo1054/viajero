# Algoritmo Genético - Problema del Agente Viajero (TSP)

Una aplicación web interactiva que resuelve el Problema del Agente Viajero (TSP - Traveling Salesman Problem) usando algoritmos genéticos. Permite visualizar cómo la evolución biológica (selección, cruce y mutación) encuentra la ruta más corta entre ciudades.

## Características

- **Canvas Interactivo**: Haz clic para añadir ciudades (azul) y obstáculos rectangulares (rojo)
- **Algoritmo Genético Completo**: Selección por torneo, cruce OX, mutación adaptativa
- **Obstáculos Rectangulares**: Penalización automática si la ruta cruza obstáculos
- **Visualización en Tiempo Real**: Ve cómo evoluciona la solución generación tras generación
- **Estadísticas Detalladas**: Gráficos de evolución del fitness y métricas de rendimiento
- **100% en Español**: Interfaz completamente localizada

## Deploy en Vercel

### Opción 1: Conectar desde GitHub (Recomendado)

1. Sube este repositorio a GitHub
2. Ve a [vercel.com](https://vercel.com)
3. Haz clic en "New Project" y selecciona tu repositorio
4. Vercel detectará automáticamente que es un proyecto Next.js
5. Haz clic en "Deploy" ¡Listo!

### Opción 2: Usar Vercel CLI

\`\`\`bash
npm i -g vercel
vercel
\`\`\`

## Uso Local

### Requisitos
- Node.js 18+

### Instalación

\`\`\`bash
git clone <tu-repo>
cd tsp-algoritmo-genetico
npm install
npm run dev
\`\`\`

Accede a `http://localhost:3000`

## Cómo Usar la Aplicación

### Paso 1: Agregar Ciudades
1. Selecciona el modo "Ciudades" en el panel
2. Haz clic en el canvas para colocar ciudades
3. Las ciudades se muestran como puntos azules

### Paso 2: Agregar Obstáculos (Opcional)
1. Cambia al modo "Obstáculos"
2. Haz clic para colocar obstáculos rectangulares
3. Los obstáculos se muestran en rojo

### Paso 3: Configurar Parámetros Genéticos
- **Generaciones**: Número de iteraciones (1-100)
- **Tamaño Población**: Cantidad de soluciones (20-200)
- **Tasa Mutación**: Probabilidad de cambios (0-1)
- **Tasa Cruce**: Probabilidad de combinación (0-1)

### Paso 4: Ejecutar Evolución
1. Presiona "Comenzar Evolución"
2. Observa cómo la ruta mejora generación tras generación
3. Los segmentos que cruzan obstáculos se resaltan en rojo oscuro
4. El gráfico muestra la evolución del fitness

## Algoritmo Genético Explicado

### Operadores Biológicos

**Selección**: Tournament Selection de 3 individuos aleatorios

**Cruce**: Order Crossover (OX) - específico para problemas de permutación

**Mutación**: Swap Mutation - intercambia dos ciudades aleatorias

**Elitismo**: Conserva el 10% de mejores individuos

### Función de Fitness

\`\`\`
fitness = 1 / (distancia_total + penalidad_obstáculos + 1)
\`\`\`

- Mayor fitness = mejor solución
- Penalidad: 1000 puntos por cada segmento que cruza un obstáculo

### Detección de Colisiones

Se verifica si cada segmento de la ruta intersecta con los rectángulos de obstáculos. Si hay intersección, se aplica penalización.

## Estructura del Proyecto

\`\`\`
├── app/
│   ├── page.tsx                    # Página principal
│   ├── layout.tsx                  # Layout global
│   ├── globals.css                 # Estilos globales
│   └── api/
│       └── evolve/route.ts         # Endpoint del algoritmo genético
├── components/
│   ├── canvas-visualizador.tsx     # Canvas interactivo
│   ├── panel-control.tsx           # Panel de control
│   └── estadisticas-evolucion.tsx  # Gráficos y estadísticas
└── lib/
    └── utils.ts                    # Utilidades compartidas
\`\`\`

## Ejemplos de Casos

### Caso Simple
- 5 ciudades, sin obstáculos
- 10 generaciones
- Resultado inmediato

### Caso Intermedio
- 10-15 ciudades con 2-3 obstáculos
- 30-50 generaciones
- Solución buena en tiempo razonable

### Caso Complejo
- 20+ ciudades con múltiples obstáculos
- 50-100 generaciones
- Mejor solución encontrada tras evolución prolongada

## Variables de Entorno

Este proyecto no requiere variables de entorno. El algoritmo corre completamente en el servidor Next.js.

## Tecnologías

- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js 16, API Routes
- **Visualización**: Canvas HTML5, Recharts
- **Algoritmo**: Genético con operadores biológicos

## Posibles Mejoras Futuras

- Algoritmos de cruce más avanzados (CX, PMX)
- Parámetros adaptativos dinámicos
- Comparación con otras heurísticas
- Importar/exportar ciudades desde archivos
- Modo oscuro

## Recursos Educativos

- [Traveling Salesman Problem](https://en.wikipedia.org/wiki/Travelling_salesman_problem)
- [Genetic Algorithms](https://en.wikipedia.org/wiki/Genetic_algorithm)
- [Order Crossover](https://en.wikipedia.org/wiki/Crossover_(genetic_algorithm)#Order_crossover_(OX))

## Licencia

Libre para uso educativo y personal.
