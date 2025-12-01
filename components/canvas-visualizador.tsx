"use client"

import type React from "react"

import { useEffect, useRef, forwardRef } from "react"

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

interface CanvasVisualizadorProps {
  ciudades: Ciudad[]
  obstaculos: Obstaculo[]
  ruta?: number[]
  rutasConColision?: number[] // para mostrar segmentos que colisionen
  onClick: (x: number, y: number) => void
}

const CanvasVisualizador = forwardRef<HTMLCanvasElement, CanvasVisualizadorProps>(
  ({ ciudades, obstaculos, ruta, rutasConColision, onClick }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const ANCHO = 600
    const ALTO = 600

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      // Fondo blanco
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, ANCHO, ALTO)

      // Grid
      ctx.strokeStyle = "#f0f0f0"
      ctx.lineWidth = 1
      for (let i = 0; i < ANCHO; i += 50) {
        ctx.beginPath()
        ctx.moveTo(i, 0)
        ctx.lineTo(i, ALTO)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(0, i)
        ctx.lineTo(ANCHO, i)
        ctx.stroke()
      }

      ctx.fillStyle = "rgba(239, 68, 68, 0.2)"
      ctx.strokeStyle = "#ef4444"
      ctx.lineWidth = 2
      obstaculos.forEach((obstaculo) => {
        ctx.fillRect(
          obstaculo.x - obstaculo.ancho / 2,
          obstaculo.y - obstaculo.alto / 2,
          obstaculo.ancho,
          obstaculo.alto,
        )
        ctx.strokeRect(
          obstaculo.x - obstaculo.ancho / 2,
          obstaculo.y - obstaculo.alto / 2,
          obstaculo.ancho,
          obstaculo.alto,
        )
      })

      if (ruta && ruta.length > 1) {
        ctx.strokeStyle = "#3b82f6"
        ctx.lineWidth = 2
        ctx.beginPath()

        const primerIndice = ruta[0]
        ctx.moveTo(ciudades[primerIndice].x, ciudades[primerIndice].y)

        for (let i = 1; i < ruta.length; i++) {
          const indice = ruta[i]
          ctx.lineTo(ciudades[indice].x, ciudades[indice].y)
        }

        ctx.lineTo(ciudades[primerIndice].x, ciudades[primerIndice].y)
        ctx.stroke()

        if (rutasConColision && rutasConColision.length > 0) {
          ctx.strokeStyle = "#dc2626"
          ctx.lineWidth = 3
          for (let i = 0; i < rutasConColision.length; i += 2) {
            if (rutasConColision[i + 1] !== undefined) {
              const idx1 = rutasConColision[i]
              const idx2 = rutasConColision[i + 1]
              ctx.beginPath()
              ctx.moveTo(ciudades[idx1].x, ciudades[idx1].y)
              ctx.lineTo(ciudades[idx2].x, ciudades[idx2].y)
              ctx.stroke()
            }
          }
        }
      }

      // Dibujar ciudades
      ciudades.forEach((ciudad, indice) => {
        ctx.fillStyle = ruta ? "#3b82f6" : "#6366f1"
        ctx.beginPath()
        ctx.arc(ciudad.x, ciudad.y, 8, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "#ffffff"
        ctx.font = "bold 12px Arial"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(indice.toString(), ciudad.x, ciudad.y)
      })

      // Borde del canvas
      ctx.strokeStyle = "#d1d5db"
      ctx.lineWidth = 2
      ctx.strokeRect(0, 0, ANCHO, ALTO)
    }, [ciudades, obstaculos, ruta, rutasConColision])

    const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = Math.round(e.clientX - rect.left)
      const y = Math.round(e.clientY - rect.top)

      console.log("[v0] Click en canvas:", { x, y, rectLeft: rect.left, rectTop: rect.top })

      onClick(x, y)
    }

    return (
      <div className="flex flex-col items-center gap-2">
        <canvas
          ref={canvasRef}
          width={ANCHO}
          height={ALTO}
          onClick={handleClick}
          className="cursor-crosshair border-2 border-gray-300 rounded-lg bg-white shadow-md"
          style={{ touchAction: "none", display: "block" }}
        />
        <div className="text-xs text-gray-600 space-y-1">
          <p>Haz clic para añadir elementos</p>
          <p className="text-blue-600">Azul = Segmentos normales</p>
          <p className="text-red-600">Rojo = Segmentos que cruzan obstáculos (penalizados)</p>
        </div>
      </div>
    )
  },
)

CanvasVisualizador.displayName = "CanvasVisualizador"

export default CanvasVisualizador
