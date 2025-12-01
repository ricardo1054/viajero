"""
Algoritmo Genético para el Problema del Agente Viajero (TSP)
Implementación en Python como referencia de la lógica.

NOTA: Este archivo es una referencia. La API en producción usa TypeScript (/app/api/evolve/route.ts)
para mejor rendimiento en Vercel. Este código puede ejecutarse localmente si necesitas la versión Python.
"""

from typing import List, Tuple
import random
import math


class Ciudad:
    def __init__(self, x: float, y: float):
        self.x = x
        self.y = y


class Obstaculo:
    def __init__(self, x: float, y: float, ancho: float, alto: float):
        self.x = x
        self.y = y
        self.ancho = ancho
        self.alto = alto


class Individuo:
    """Representa una posible ruta (solución) del TSP"""
    
    def __init__(self, ciudades: List[Ciudad], ruta: List[int] = None):
        self.ciudades = ciudades
        if ruta:
            self.ruta = ruta
        else:
            self.ruta = list(range(len(ciudades)))
            random.shuffle(self.ruta)
        self._fitness = None
    
    def calcular_distancia(self) -> float:
        """Calcula la distancia total de la ruta"""
        distancia = 0
        for i in range(len(self.ruta)):
            ciudad_actual = self.ciudades[self.ruta[i]]
            ciudad_siguiente = self.ciudades[self.ruta[(i + 1) % len(self.ruta)]]
            dx = ciudad_actual.x - ciudad_siguiente.x
            dy = ciudad_actual.y - ciudad_siguiente.y
            distancia += math.sqrt(dx * dx + dy * dy)
        return distancia
    
    def linea_cruza_rectangulo(self, p1: Ciudad, p2: Ciudad, rect: Obstaculo) -> bool:
        """Detecta si una línea (segmento) cruza un rectángulo"""
        x1 = rect.x - rect.ancho / 2
        y1 = rect.y - rect.alto / 2
        x2 = rect.x + rect.ancho / 2
        y2 = rect.y + rect.alto / 2
        
        return self.linea_intersecta_rectangulo(
            p1.x, p1.y, p2.x, p2.y,
            x1, y1, x2, y2
        )
    
    def linea_intersecta_rectangulo(
        self, x1: float, y1: float, x2: float, y2: float,
        rect_x1: float, rect_y1: float, rect_x2: float, rect_y2: float
    ) -> bool:
        """Algoritmo de intersección línea-rectángulo usando clipping"""
        dx = x2 - x1
        dy = y2 - y1
        
        t_min = 0.0
        t_max = 1.0
        
        # Eje X
        if dx != 0:
            t1 = (rect_x1 - x1) / dx
            t2 = (rect_x2 - x1) / dx
            t_min = max(t_min, min(t1, t2))
            t_max = min(t_max, max(t1, t2))
        elif x1 < rect_x1 or x1 > rect_x2:
            return False
        
        # Eje Y
        if dy != 0:
            t1 = (rect_y1 - y1) / dy
            t2 = (rect_y2 - y1) / dy
            t_min = max(t_min, min(t1, t2))
            t_max = min(t_max, max(t1, t2))
        elif y1 < rect_y1 or y1 > rect_y2:
            return False
        
        return t_min <= t_max
    
    def calcular_fitness(self, obstaculos: List[Obstaculo] = None) -> float:
        """
        Calcula el fitness (aptitud) de la ruta.
        Mayor fitness = mejor solución.
        Se penaliza si la ruta cruza obstáculos.
        """
        distancia = self.calcular_distancia()
        penalidad = 0
        
        if obstaculos:
            for i in range(len(self.ruta)):
                ciudad_actual = self.ciudades[self.ruta[i]]
                ciudad_siguiente = self.ciudades[self.ruta[(i + 1) % len(self.ruta)]]
                
                for obstaculo in obstaculos:
                    if self.linea_cruza_rectangulo(ciudad_actual, ciudad_siguiente, obstaculo):
                        penalidad += 1000  # Penalización alta
        
        self._fitness = 1 / (distancia + penalidad + 1)
        return self._fitness
    
    def obtener_fitness(self) -> float:
        return self._fitness if self._fitness is not None else 0
    
    def copiar(self) -> 'Individuo':
        return Individuo(self.ciudades, self.ruta[:])


class AlgoritmoGenetico:
    """Implementa el algoritmo genético para resolver TSP"""
    
    def __init__(
        self,
        ciudades: List[Ciudad],
        tamanio_poblacion: int = 50,
        tasa_mutacion: float = 0.1,
        tasa_cruce: float = 0.8
    ):
        self.ciudades = ciudades
        self.tamanio_poblacion = tamanio_poblacion
        self.tasa_mutacion = tasa_mutacion
        self.tasa_cruce = tasa_cruce
        self.poblacion: List[Individuo] = []
        self.mejor_individuo: Individuo = None
        self.historial_fitness: List[float] = []
        self.obstaculos: List[Obstaculo] = []
    
    def inicializar_poblacion(self) -> None:
        """Crea la población inicial aleatoria"""
        self.poblacion = [Individuo(self.ciudades) for _ in range(self.tamanio_poblacion)]
    
    def evaluar_poblacion(self) -> None:
        """Evalúa el fitness de todos los individuos y rastrea el mejor"""
        for individuo in self.poblacion:
            individuo.calcular_fitness(self.obstaculos)
        
        mejor = max(self.poblacion, key=lambda x: x.obtener_fitness())
        
        if self.mejor_individuo is None or mejor.obtener_fitness() > self.mejor_individuo.obtener_fitness():
            self.mejor_individuo = mejor.copiar()
        
        self.historial_fitness.append(self.mejor_individuo.obtener_fitness())
    
    def seleccionar_padres(self) -> Tuple[Individuo, Individuo]:
        """Selección por torneo: elige los mejores de una muestra aleatoria"""
        tamanio_torneo = 5
        
        def crear_torneo():
            torneo = [random.choice(self.poblacion) for _ in range(tamanio_torneo)]
            return max(torneo, key=lambda x: x.obtener_fitness())
        
        return crear_torneo(), crear_torneo()
    
    def cruzar(self, padre1: Individuo, padre2: Individuo) -> Individuo:
        """
        Cruce OX (Order Crossover) específico para TSP.
        Mantiene el orden relativo de las ciudades.
        """
        if random.random() > self.tasa_cruce:
            return padre1.copiar()
        
        tamanio = len(padre1.ruta)
        punto1 = random.randint(0, tamanio - 1)
        punto2 = random.randint(punto1, tamanio - 1)
        
        hijo_ruta = [None] * tamanio
        
        # Copiar segmento del padre1
        for i in range(punto1, punto2 + 1):
            hijo_ruta[i] = padre1.ruta[i]
        
        # Llenar el resto del padre2
        pos = (punto2 + 1) % tamanio
        for ciudad in padre2.ruta:
            if ciudad not in hijo_ruta:
                while hijo_ruta[pos] is not None:
                    pos = (pos + 1) % tamanio
                hijo_ruta[pos] = ciudad
        
        return Individuo(self.ciudades, hijo_ruta)
    
    def mutar(self, individuo: Individuo) -> None:
        """Mutación: intercambia dos ciudades al azar"""
        for _ in range(len(individuo.ruta)):
            if random.random() < self.tasa_mutacion:
                idx1 = random.randint(0, len(individuo.ruta) - 1)
                idx2 = random.randint(0, len(individuo.ruta) - 1)
                individuo.ruta[idx1], individuo.ruta[idx2] = individuo.ruta[idx2], individuo.ruta[idx1]
    
    def evolucion(self, generaciones: int) -> dict:
        """Ejecuta el algoritmo genético por N generaciones"""
        self.inicializar_poblacion()
        
        for generacion in range(generaciones):
            self.evaluar_poblacion()
            
            nueva_poblacion = [self.mejor_individuo.copiar()]  # Elitismo
            
            while len(nueva_poblacion) < self.tamanio_poblacion:
                padre1, padre2 = self.seleccionar_padres()
                hijo = self.cruzar(padre1, padre2)
                self.mutar(hijo)
                nueva_poblacion.append(hijo)
            
            self.poblacion = nueva_poblacion
        
        self.evaluar_poblacion()
        
        # Calcular rutas con colisión
        rutas_con_colision = []
        if self.obstaculos:
            for i in range(len(self.mejor_individuo.ruta)):
                ciudad_actual = self.ciudades[self.mejor_individuo.ruta[i]]
                ciudad_siguiente = self.ciudades[self.mejor_individuo.ruta[(i + 1) % len(self.mejor_individuo.ruta)]]
                
                for obstaculo in self.obstaculos:
                    if self.mejor_individuo.linea_cruza_rectangulo(ciudad_actual, ciudad_siguiente, obstaculo):
                        rutas_con_colision.append(self.mejor_individuo.ruta[i])
                        rutas_con_colision.append(self.mejor_individuo.ruta[(i + 1) % len(self.mejor_individuo.ruta)])
                        break
        
        # Calcular penalidad total
        penalidad = 0
        if self.obstaculos:
            for i in range(len(self.mejor_individuo.ruta)):
                ciudad_actual = self.ciudades[self.mejor_individuo.ruta[i]]
                ciudad_siguiente = self.ciudades[self.mejor_individuo.ruta[(i + 1) % len(self.mejor_individuo.ruta)]]
                
                for obstaculo in self.obstaculos:
                    if self.mejor_individuo.linea_cruza_rectangulo(ciudad_actual, ciudad_siguiente, obstaculo):
                        penalidad += 1000
        
        return {
            "ruta": self.mejor_individuo.ruta,
            "distancia": self.mejor_individuo.calcular_distancia(),
            "fitness": self.mejor_individuo.obtener_fitness(),
            "historial": self.historial_fitness,
            "rutasConColision": rutas_con_colision,
            "penalidad": penalidad
        }


if __name__ == "__main__":
    # Ejemplo de uso
    ciudades = [
        Ciudad(100, 100),
        Ciudad(200, 150),
        Ciudad(300, 100),
        Ciudad(250, 50),
        Ciudad(150, 80),
    ]
    
    obstaculos = [
        Obstaculo(200, 100, 60, 40),
    ]
    
    ag = AlgoritmoGenetico(ciudades, tamanio_poblacion=30, tasa_mutacion=0.1)
    ag.obstaculos = obstaculos
    
    resultado = ag.evolucion(generaciones=50)
    
    print(f"Mejor ruta: {resultado['ruta']}")
    print(f"Distancia total: {resultado['distancia']:.2f}")
    print(f"Fitness: {resultado['fitness']:.6f}")
    print(f"Penalidad por obstáculos: {resultado['penalidad']}")
