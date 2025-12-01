# Guía: Algoritmo Genético para TSP

## Archivos Python

Este proyecto incluye implementaciones de referencia en Python que explican la lógica del algoritmo.

### `lib/algoritmo_genetico.py`

**Implementación completa en Python** del algoritmo genético. Puede ejecutarse localmente:

\`\`\`bash
python lib/algoritmo_genetico.py
\`\`\`

Contiene:
- **Clase `Individuo`**: Representa una ruta (solución) del TSP
  - `calcular_distancia()`: Suma distancias entre ciudades consecutivas
  - `calcular_fitness()`: Evalúa calidad (inversa de distancia + penalidad)
  - `linea_cruza_rectangulo()`: Detecta colisiones con obstáculos

- **Clase `AlgoritmoGenetico`**: Implementa la evolución biológica
  - `inicializar_poblacion()`: Crea soluciones aleatorias
  - `seleccionar_padres()`: Selección por torneo (5 individuos)
  - `cruzar()`: Cruce OX (Order Crossover) para TSP
  - `mutar()`: Intercambio de ciudades
  - `evolucion()`: Ejecuta N generaciones con elitismo

## En Producción (Vercel)

La aplicación corre en **TypeScript** (`/app/api/evolve/route.ts`) por rendimiento:
- ✅ Más rápido que Python en serverless
- ✅ Compatible con Vercel sin dependencias externas
- ✅ Misma lógica que la versión Python

## Algoritmo Genético Explicado

### 1. Población Inicial
- Se crean 50 individuos con rutas aleatorias
- Cada individuo = una permutación de ciudades

### 2. Fitness (Aptitud)
\`\`\`
fitness = 1 / (distancia_total + penalidad)
\`\`\`
- Mayor fitness = mejor solución
- Penalidad = 1000 × número de segmentos que cruzan obstáculos

### 3. Selección
- **Torneo**: Se eligen 5 individuos al azar, se copia el mejor
- Se hace 2 veces para obtener padre1 y padre2

### 4. Cruce (Crossover OX)
Específico para TSP - mantiene ciudades sin repetir:
1. Elegir 2 puntos de corte en padre1
2. Copiar segmento del padre1 al hijo
3. Llenar espacios con orden del padre2

### 5. Mutación
- Para cada gen: 10% de probabilidad de intercambiar 2 ciudades
- Agrega variabilidad genética

### 6. Elitismo
- El mejor individuo de cada generación siempre sobrevive
- Garantiza que no empeore

## Penalidad por Obstáculos

Cuando un segmento de ruta cruza un obstáculo rectangu

lar:
- Se suma 1000 a la penalidad total
- El fitness disminuye (solución menos apta)
- En visualización, segmento se dibuja en **rojo oscuro**

## Parámetros Ajustables

- **Tamaño población**: 50 individuos (cambiar en panel)
- **Tasa mutación**: 0.1 (10% de genes mutan)
- **Tasa cruce**: 0.8 (80% probabilidad de hacer cruce)
- **Generaciones**: 10-100 (más = mejor resultado)

## Resultados Esperados

5 ciudades, 50 generaciones:
- Generación 1: Ruta aleatoria
- Generación 25: Mejora notable
- Generación 50: Ruta casi óptima
