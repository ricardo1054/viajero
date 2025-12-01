import { type NextRequest, NextResponse } from "next/server"

interface Ciudad {
  x: number
  y: number
}

interface Obstaculo {
  x: number
  y: number
  ancho: number
  alto: number
}

class Individuo {
  ciudades: Ciudad[]
  ruta: number[]
  _fitness: number | null = null

  constructor(ciudades: Ciudad[], ruta?: number[]) {
    this.ciudades = ciudades
    if (ruta) {
      this.ruta = ruta
    } else {
      this.ruta = Array.from({ length: ciudades.length }, (_, i) => i)
      this.ruta.sort(() => Math.random() - 0.5)
    }
  }

  calcularDistancia(): number {
    let distancia = 0
    for (let i = 0; i < this.ruta.length; i++) {
      const ciudadActual = this.ciudades[this.ruta[i]]
      const ciudadSiguiente = this.ciudades[this.ruta[(i + 1) % this.ruta.length]]
      const dx = ciudadActual.x - ciudadSiguiente.x
      const dy = ciudadActual.y - ciudadSiguiente.y
      distancia += Math.sqrt(dx * dx + dy * dy)
    }
    return distancia
  }

  lineaCruzaRectangulo(p1: Ciudad, p2: Ciudad, rect: Obstaculo): boolean {
    const x1 = rect.x - rect.ancho / 2
    const y1 = rect.y - rect.alto / 2
    const x2 = rect.x + rect.ancho / 2
    const y2 = rect.y + rect.alto / 2

    // Comprobar si la línea intersecta el rectángulo
    return this.lineaIntersectaRectangulo(p1.x, p1.y, p2.x, p2.y, x1, y1, x2, y2)
  }

  private lineaIntersectaRectangulo(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rectX1: number,
    rectY1: number,
    rectX2: number,
    rectY2: number,
  ): boolean {
    // Verificar si los puntos están en lados opuestos del rectángulo
    const dx = x2 - x1
    const dy = y2 - y1

    // Parámetros t para las intersecciones con los bordes del rectángulo
    let tMin = 0
    let tMax = 1

    // Eje X
    if (dx !== 0) {
      const t1 = (rectX1 - x1) / dx
      const t2 = (rectX2 - x1) / dx
      tMin = Math.max(tMin, Math.min(t1, t2))
      tMax = Math.min(tMax, Math.max(t1, t2))
    } else if (x1 < rectX1 || x1 > rectX2) {
      return false
    }

    // Eje Y
    if (dy !== 0) {
      const t1 = (rectY1 - y1) / dy
      const t2 = (rectY2 - y1) / dy
      tMin = Math.max(tMin, Math.min(t1, t2))
      tMax = Math.min(tMax, Math.max(t1, t2))
    } else if (y1 < rectY1 || y1 > rectY2) {
      return false
    }

    return tMin <= tMax
  }

  calcularRutasConColision(obstaculos?: Obstaculo[]): number[] {
    const rutasConColision: number[] = []

    if (obstaculos && obstaculos.length > 0) {
      for (let i = 0; i < this.ruta.length; i++) {
        const ciudadActual = this.ciudades[this.ruta[i]]
        const ciudadSiguiente = this.ciudades[this.ruta[(i + 1) % this.ruta.length]]

        for (const obstaculo of obstaculos) {
          if (this.lineaCruzaRectangulo(ciudadActual, ciudadSiguiente, obstaculo)) {
            rutasConColision.push(this.ruta[i], this.ruta[(i + 1) % this.ruta.length])
            break
          }
        }
      }
    }

    return rutasConColision
  }

  calcularFitness(obstaculos?: Obstaculo[]): number {
    const distancia = this.calcularDistancia()

    let penalidad = 0
    if (obstaculos && obstaculos.length > 0) {
      for (let i = 0; i < this.ruta.length; i++) {
        const ciudadActual = this.ciudades[this.ruta[i]]
        const ciudadSiguiente = this.ciudades[this.ruta[(i + 1) % this.ruta.length]]

        for (const obstaculo of obstaculos) {
          if (this.lineaCruzaRectangulo(ciudadActual, ciudadSiguiente, obstaculo)) {
            penalidad += 1000 // Penalización alta si cruza
          }
        }
      }
    }

    this._fitness = 1 / (distancia + penalidad + 1)
    return this._fitness
  }

  obtenerFitness(): number {
    return this._fitness !== null ? this._fitness : 0
  }

  copiar(): Individuo {
    return new Individuo(this.ciudades, [...this.ruta])
  }
}

class AlgoritmoGenetico {
  ciudades: Ciudad[]
  tamanoPoblacion: number
  tasaMutacion: number
  tasaCruce: number
  poblacion: Individuo[] = []
  mejorIndividuo: Individuo | null = null
  historialFitness: number[] = []
  obstaculos: Obstaculo[] = []

  constructor(ciudades: Ciudad[], tamanoPoblacion = 50, tasaMutacion = 0.1, tasaCruce = 0.8) {
    this.ciudades = ciudades
    this.tamanoPoblacion = tamanoPoblacion
    this.tasaMutacion = tasaMutacion
    this.tasaCruce = tasaCruce
  }

  inicializarPoblacion(): void {
    this.poblacion = Array.from({ length: this.tamanoPoblacion }, () => new Individuo(this.ciudades))
  }

  evaluarPoblacion(): void {
    for (const individuo of this.poblacion) {
      individuo.calcularFitness(this.obstaculos)
    }

    const mejor = this.poblacion.reduce((a, b) => (a.obtenerFitness() > b.obtenerFitness() ? a : b))

    if (!this.mejorIndividuo || mejor.obtenerFitness() > this.mejorIndividuo.obtenerFitness()) {
      this.mejorIndividuo = mejor.copiar()
    }

    this.historialFitness.push(this.mejorIndividuo.obtenerFitness())
  }

  seleccionarPadres(): [Individuo, Individuo] {
    const tamanioTorneo = 5
    const crearTorneo = () => {
      const torneo = []
      for (let i = 0; i < tamanioTorneo; i++) {
        const idx = Math.floor(Math.random() * this.poblacion.length)
        torneo.push(this.poblacion[idx])
      }
      return torneo.reduce((a, b) => (a.obtenerFitness() > b.obtenerFitness() ? a : b))
    }

    return [crearTorneo(), crearTorneo()]
  }

  cruzar(padre1: Individuo, padre2: Individuo): Individuo {
    if (Math.random() > this.tasaCruce) {
      return padre1.copiar()
    }

    const tamaio = padre1.ruta.length
    const punto1 = Math.floor(Math.random() * tamaio)
    const punto2 = Math.floor(Math.random() * (tamaio - punto1)) + punto1

    const hijoRuta: (number | null)[] = Array(tamaio).fill(null)

    for (let i = punto1; i <= punto2; i++) {
      hijoRuta[i] = padre1.ruta[i]
    }

    let pos = (punto2 + 1) % tamaio
    for (const ciudad of padre2.ruta) {
      if (!hijoRuta.includes(ciudad)) {
        while (hijoRuta[pos] !== null) {
          pos = (pos + 1) % tamaio
        }
        hijoRuta[pos] = ciudad
      }
    }

    return new Individuo(this.ciudades, hijoRuta as number[])
  }

  mutar(individuo: Individuo): void {
    for (let i = 0; i < individuo.ruta.length; i++) {
      if (Math.random() < this.tasaMutacion) {
        const idx1 = Math.floor(Math.random() * individuo.ruta.length)
        const idx2 = Math.floor(Math.random() * individuo.ruta.length)
        ;[individuo.ruta[idx1], individuo.ruta[idx2]] = [individuo.ruta[idx2], individuo.ruta[idx1]]
      }
    }
  }

  evolucion(generaciones: number): {
    ruta: number[]
    distancia: number
    fitness: number
    historial: number[]
    rutasConColision: number[]
    penalidad: number
  } {
    this.inicializarPoblacion()

    for (let generacion = 0; generacion < generaciones; generacion++) {
      this.evaluarPoblacion()

      const nuevaPoblacion: Individuo[] = []
      nuevaPoblacion.push(this.mejorIndividuo!.copiar())

      while (nuevaPoblacion.length < this.tamanoPoblacion) {
        const [padre1, padre2] = this.seleccionarPadres()
        const hijo = this.cruzar(padre1, padre2)
        this.mutar(hijo)
        nuevaPoblacion.push(hijo)
      }

      this.poblacion = nuevaPoblacion
    }

    this.evaluarPoblacion()

    const rutasConColision = this.mejorIndividuo!.calcularRutasConColision(this.obstaculos)
    let penalidad = 0

    if (this.obstaculos && this.obstaculos.length > 0) {
      for (let i = 0; i < this.mejorIndividuo!.ruta.length; i++) {
        const ciudadActual = this.ciudades[this.mejorIndividuo!.ruta[i]]
        const ciudadSiguiente = this.ciudades[this.mejorIndividuo!.ruta[(i + 1) % this.mejorIndividuo!.ruta.length]]

        for (const obstaculo of this.obstaculos) {
          if (this.mejorIndividuo!.lineaCruzaRectangulo(ciudadActual, ciudadSiguiente, obstaculo)) {
            penalidad += 1000
          }
        }
      }
    }

    return {
      ruta: this.mejorIndividuo!.ruta,
      distancia: this.mejorIndividuo!.calcularDistancia(),
      fitness: this.mejorIndividuo!.obtenerFitness(),
      historial: this.historialFitness,
      rutasConColision,
      penalidad,
    }
  }
}

const sesiones: Map<string, { ag: AlgoritmoGenetico; ciudades: Ciudad[] }> = new Map()

export async function POST(request: NextRequest) {
  try {
    const datos = await request.json()

    const {
      ciudades,
      tamaño_poblacion = 50,
      tasa_mutacion = 0.1,
      tasa_cruce = 0.8,
      generaciones = 10,
      obstaculos = [],
      sesion_id,
    } = datos

    if (!ciudades || ciudades.length < 2) {
      return NextResponse.json({ error: "Se necesitan al menos 2 ciudades" }, { status: 400 })
    }

    const nuevoSesionId = sesion_id || Math.random().toString(36).substring(7)

    const ag = new AlgoritmoGenetico(ciudades, tamaño_poblacion, tasa_mutacion, tasa_cruce)
    ag.obstaculos = obstaculos

    const resultado = ag.evolucion(generaciones)

    sesiones.set(nuevoSesionId, { ag, ciudades })

    return NextResponse.json({
      ...resultado,
      sesion_id: nuevoSesionId,
    })
  } catch (error) {
    console.error("[v0] Error en /api/evolve:", error)
    return NextResponse.json({ error: "Error al procesar la evolución" }, { status: 500 })
  }
}
