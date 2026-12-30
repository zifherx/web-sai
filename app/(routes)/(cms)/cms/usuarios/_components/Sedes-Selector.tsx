"use client"

import { useSedes } from "@/hooks/queries/use-sede"
import { cn } from "@/lib/utils"

interface SedesSelectorProps {
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  invalid?: boolean
}

/** Selección múltiple de sedes (un usuario puede trabajar en varias). */
export function SedesSelector({
  value,
  onChange,
  disabled,
  invalid,
}: SedesSelectorProps) {
  const { data: sedes, isLoading } = useSedes()
  const seleccion = new Set(value)

  function toggle(id: string) {
    const next = new Set(seleccion)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChange([...next])
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Cargando sedes...</p>
  }

  return (
    <div
      role="group"
      data-invalid={invalid || undefined}
      className={cn(
        "grid max-h-56 gap-1 overflow-y-auto rounded-lg border p-2 sm:grid-cols-2",
        invalid ? "border-red-custom-500" : "border-blue-custom-500"
      )}
    >
      {sedes?.map((sede) => (
        <label
          key={sede.id}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <input
            type="checkbox"
            className="size-4 accent-blue-custom-500"
            checked={seleccion.has(sede.id)}
            onChange={() => toggle(sede.id)}
            disabled={disabled}
          />
          <span>
            {sede.name}
            <span className="text-muted-foreground"> · {sede.ciudad}</span>
          </span>
        </label>
      ))}
      {sedes?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No hay sedes registradas.
        </p>
      )}
    </div>
  )
}
