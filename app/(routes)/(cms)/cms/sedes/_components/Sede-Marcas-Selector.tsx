"use client"

import { useActiveMarcas } from "@/hooks/queries/use-marca"
import { cn } from "@/lib/utils"
import Image from "next/image"

interface SedeMarcasSelectorProps {
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  label: string
}

/** Selección múltiple de marcas con logo. */
export function SedeMarcasSelector({
  value,
  onChange,
  disabled,
  label,
}: SedeMarcasSelectorProps) {
  const { data: marcas, isLoading } = useActiveMarcas()
  const seleccion = new Set(value)

  function toggle(id: string) {
    const next = new Set(seleccion)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChange([...next])
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Cargando marcas...</p>
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-2 gap-2 sm:grid-cols-3"
    >
      {marcas?.map((marca) => {
        const activa = seleccion.has(marca.id)
        return (
          <label
            key={marca.id}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm transition hover:bg-muted/40",
              activa && "border-blue-custom-500 bg-sky-custom-500/5",
              disabled && "cursor-not-allowed opacity-50"
            )}
          >
            <input
              type="checkbox"
              className="size-4 accent-blue-custom-500"
              checked={activa}
              onChange={() => toggle(marca.id)}
              disabled={disabled}
            />
            <span className="relative h-6 w-6 shrink-0">
              {marca.imageUrl && (
                <Image
                  src={marca.imageUrl}
                  alt=""
                  fill
                  sizes="24px"
                  className="object-contain"
                />
              )}
            </span>
            <span className="truncate">{marca.name}</span>
          </label>
        )
      })}
      {marcas?.length === 0 && (
        <p className="text-sm text-muted-foreground">No hay marcas activas.</p>
      )}
    </div>
  )
}
