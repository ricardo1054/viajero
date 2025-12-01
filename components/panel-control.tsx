"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { RotateCcw, Trash2, Play } from "lucide-react"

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

interface PanelControlProps {
  ciudadesCount: number
  obstaculosCount: number
  modoAgregacion: "ciudad" | "obstaculo"
  onModoChange: (modo: "ciudad" | "obstaculo") => void
  onEvolucion: (generaciones: number) => void
  onLimpiar: () => void
  onEliminarCiudad: (index: number) => void
  onEliminarObstaculo: (index: number) => void
  ciudades: Ciudad[]
  obstaculos: Obstaculo[]
  cargando: boolean
}

export default function PanelControl({
  ciudadesCount,
  obstaculosCount,
  modoAgregacion,
  onModoChange,
  onEvolucion,
  onLimpiar,
  onEliminarCiudad,
  onEliminarObstaculo,
  ciudades,
  obstaculos,
  cargando,
}: PanelControlProps) {
  const [generaciones, setGeneraciones] = useState(20)

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h3 className="font-semibold mb-3">Modo de Agregación</h3>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={modoAgregacion === "ciudad" ? "default" : "outline"}
            onClick={() => onModoChange("ciudad")}
            className="text-sm"
          >
            Ciudades
          </Button>
          <Button
            variant={modoAgregacion === "obstaculo" ? "default" : "outline"}
            onClick={() => onModoChange("obstaculo")}
            className="text-sm"
          >
            Obstáculos
          </Button>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="font-semibold mb-3">Estadísticas</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Ciudades:</span>
            <span className="font-semibold text-blue-600">{ciudadesCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Obstáculos:</span>
            <span className="font-semibold text-red-600">{obstaculosCount}</span>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <label className="block text-sm font-semibold mb-2">
          Generaciones: <span className="text-blue-600">{generaciones}</span>
        </label>
        <input
          type="range"
          min="1"
          max="100"
          value={generaciones}
          onChange={(e) => setGeneraciones(Number(e.target.value))}
          className="w-full"
        />
        <p className="text-xs text-gray-500 mt-2">Más generaciones = mejor solución (más lento)</p>
      </Card>

      <div className="space-y-2">
        <Button
          onClick={() => onEvolucion(generaciones)}
          disabled={ciudadesCount < 2 || cargando}
          className="w-full bg-green-600 hover:bg-green-700"
        >
          <Play className="w-4 h-4 mr-2" />
          {cargando ? "Evolucionando..." : "Comenzar Evolución"}
        </Button>

        <Button onClick={onLimpiar} variant="outline" className="w-full bg-transparent">
          <RotateCcw className="w-4 h-4 mr-2" />
          Limpiar Todo
        </Button>
      </div>

      {ciudades.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-2 text-sm">Ciudades</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto text-xs">
            {ciudades.map((ciudad, idx) => (
              <div key={idx} className="flex justify-between items-center bg-blue-50 p-2 rounded">
                <span>
                  C{idx}: ({Math.round(ciudad.x)}, {Math.round(ciudad.y)})
                </span>
                <button onClick={() => onEliminarCiudad(idx)} className="text-red-600 hover:text-red-800">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {obstaculos.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-2 text-sm">Obstáculos (Rectángulos)</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto text-xs">
            {obstaculos.map((obstaculo, idx) => (
              <div key={idx} className="flex justify-between items-center bg-red-50 p-2 rounded">
                <span>
                  O{idx}: ({Math.round(obstaculo.x)}, {Math.round(obstaculo.y)})
                </span>
                <button onClick={() => onEliminarObstaculo(idx)} className="text-red-600 hover:text-red-800">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
