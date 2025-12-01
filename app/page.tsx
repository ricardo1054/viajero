"use client"

import { useState, useRef } from "react"
import CanvasVisualizador from "@/components/canvas-visualizador"
import PanelControl from "@/components/panel-control"
import EstadisticasEvolucion from "@/components/estadisticas-evolucion"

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

interface ResultadoEvolucion {
  ruta: number[]
  distancia: number
  fitness: number
  historial: number[]
  sesion_id: string
  rutasConColision?: number[]
  penalidad?: number
}

export default function Home() {
  const [ciudades, setCiudades] = useState<Ciudad[]>([])
  const [obstaculos, setObstaculos] = useState<Obstaculo[]>([])
  const [resultado, setResultado] = useState<ResultadoEvolucion | null>(null)
  const [cargando, setCargando] = useState(false)
  const [modoAgregacion, setModoAgregacion] = useState<"ciudad" | "obstaculo">("ciudad")
  const canvasRef = useRef<any>(null)
  const sesionIdRef = useRef<string>("")

  const agregarCiudad = (x: number, y: number) => {
    if (modoAgregacion === "ciudad") {
      console.log("[v0] Agregando ciudad en:", { x, y })
      setCiudades([...ciudades, { x, y }])
    } else {
      console.log("[v0] Agregando obstáculo en:", { x, y })
      setObstaculos([...obstaculos, { x, y, ancho: 60, alto: 40 }])
    }
  }

  const eliminarCiudad = (index: number) => {
    setCiudades(ciudades.filter((_, i) => i !== index))
  }

  const eliminarObstaculo = (index: number) => {
    setObstaculos(obstaculos.filter((_, i) => i !== index))
  }

  const limpiar = () => {
    setCiudades([])
    setObstaculos([])
    setResultado(null)
    setModoAgregacion("ciudad")
  }

  const evolucionar = async (generaciones: number) => {
    if (ciudades.length < 2) {
      alert("Se necesitan al menos 2 ciudades")
      return
    }

    setCargando(true)
    try {
      const respuesta = await fetch("/api/evolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ciudades,
          tamaño_poblacion: 50,
          tasa_mutacion: 0.1,
          tasa_cruce: 0.8,
          generaciones,
          obstaculos: obstaculos.length > 0 ? obstaculos : undefined,
          sesion_id: sesionIdRef.current || undefined,
        }),
      })

      if (!respuesta.ok) {
        throw new Error("Error en la evolución")
      }

      const datos = await respuesta.json()
      sesionIdRef.current = datos.sesion_id
      setResultado(datos)
      console.log("[v0] Resultado de evolución:", datos)
    } catch (error) {
      console.error("[v0] Error:", error)
      alert("Error al evolucionar: " + (error instanceof Error ? error.message : "Desconocido"))
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-gray-900">Algoritmo Genético - Problema del Agente Viajero</h1>
          <p className="text-gray-600 mt-2">Resuelve el TSP usando selección natural, cruce y mutación</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-4">
              <CanvasVisualizador
                ref={canvasRef}
                ciudades={ciudades}
                obstaculos={obstaculos}
                ruta={resultado?.ruta}
                rutasConColision={resultado?.rutasConColision}
                onClick={agregarCiudad}
              />
            </div>
          </div>

          <div className="space-y-4">
            <PanelControl
              ciudadesCount={ciudades.length}
              obstaculosCount={obstaculos.length}
              modoAgregacion={modoAgregacion}
              onModoChange={setModoAgregacion}
              onEvolucion={evolucionar}
              onLimpiar={limpiar}
              onEliminarCiudad={eliminarCiudad}
              onEliminarObstaculo={eliminarObstaculo}
              ciudades={ciudades}
              obstaculos={obstaculos}
              cargando={cargando}
            />

            {resultado && <EstadisticasEvolucion resultado={resultado} ciudades={ciudades} />}
          </div>
        </div>
      </main>
    </div>
  )
}
