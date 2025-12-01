"use client"

import { Card } from "@/components/ui/card"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { AlertCircle } from "lucide-react"

interface Ciudad {
  x: number
  y: number
}

interface ResultadoEvolucion {
  ruta: number[]
  distancia: number
  fitness: number
  historial: number[]
  rutasConColision?: number[]
  penalidad?: number
}

interface EstadisticasEvolucionProps {
  resultado: ResultadoEvolucion
  ciudades: Ciudad[]
}

export default function EstadisticasEvolucion({ resultado, ciudades }: EstadisticasEvolucionProps) {
  const datosEvolucion = resultado.historial.map((fitness, idx) => ({
    generacion: idx + 1,
    fitness: Number.parseFloat(fitness.toFixed(4)),
  }))

  const segmentosConColision = resultado.rutasConColision ? resultado.rutasConColision.length / 2 : 0
  const totalSegmentos = resultado.ruta.length
  const tieneColisiones = segmentosConColision > 0

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h3 className="font-semibold mb-4">Resultados de la Evolución</h3>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded">
            <p className="text-xs text-gray-600">Distancia Total</p>
            <p className="text-lg font-bold text-blue-600">{resultado.distancia.toFixed(2)}</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded">
            <p className="text-xs text-gray-600">Fitness</p>
            <p className="text-lg font-bold text-green-600">{resultado.fitness.toFixed(4)}</p>
          </div>
        </div>

        {tieneColisiones && (
          <div className="mb-4 bg-red-50 border border-red-300 rounded p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-red-700 mb-1">Ruta Penalizada</p>
                <p className="text-xs text-red-600">
                  {segmentosConColision} de {totalSegmentos} segmentos cruzan obstáculos
                </p>
                <p className="text-xs text-red-600 mt-1">
                  Penalidad aplicada: <span className="font-bold">{resultado.penalidad || 0}</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {!tieneColisiones && resultado.penalidad === 0 && (
          <div className="mb-4 bg-green-50 border border-green-300 rounded p-3">
            <div className="text-sm">
              <p className="font-semibold text-green-700 mb-1">Ruta Óptima - Sin Obstáculos</p>
              <p className="text-xs text-green-600">Ningún segmento cruza los obstáculos. Solución válida.</p>
            </div>
          </div>
        )}

        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-600 mb-2">Ruta Óptima</p>
          <div className="bg-gray-50 p-2 rounded text-xs overflow-x-auto">
            <code className="text-blue-600">
              {resultado.ruta.join(" → ")} → {resultado.ruta[0]}
            </code>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          Generaciones Evaluadas: <span className="font-semibold">{resultado.historial.length}</span>
        </p>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-3 text-sm">Evolución del Fitness</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={datosEvolucion}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="generacion" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(value) => {
                if (typeof value === "number") {
                  return value.toFixed(4)
                }
                return value
              }}
            />
            <Line type="monotone" dataKey="fitness" stroke="#3b82f6" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-4 bg-indigo-50 border-indigo-200">
        <p className="text-xs font-semibold text-gray-700 mb-2">Leyenda del Canvas:</p>
        <div className="space-y-1 text-xs text-gray-600">
          <p>
            <span className="inline-block w-3 h-3 bg-indigo-600 rounded mr-2"></span>Ciudades (con número)
          </p>
          <p>
            <span className="inline-block w-3 h-3 bg-red-400 mr-2"></span>Obstáculos (rectángulos)
          </p>
          <p>
            <span className="inline-block w-3 h-3 bg-blue-600 rounded mr-2"></span>Ruta óptima - Segmentos normales
          </p>
          <p>
            <span className="inline-block w-3 h-3 bg-red-600 rounded mr-2"></span>Ruta óptima - Segmentos penalizados
          </p>
        </div>
      </Card>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-xs text-gray-700">
          <span className="font-semibold">Consejo:</span> Para mejores resultados, aumenta el número de generaciones. El
          algoritmo mejora con cada iteración.
        </p>
      </Card>
    </div>
  )
}
