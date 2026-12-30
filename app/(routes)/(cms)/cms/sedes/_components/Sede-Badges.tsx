import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type IMarcaRef } from "@/types"
import Image from "next/image"

export function SedeStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant={isActive ? "default" : "secondary"}
      className={cn(isActive && "bg-emerald-600 hover:bg-emerald-600")}
    >
      {isActive ? "Activa" : "Inactiva"}
    </Badge>
  )
}

export function SedeTipoBadges({ isTaller }: { isTaller: boolean }) {
  return (
    <div className="flex flex-wrap gap-1">
      <Badge variant="outline">Ventas</Badge>
      {isTaller && (
        <Badge variant="outline" className="border-amber-500 text-amber-700">
          Taller
        </Badge>
      )}
    </div>
  )
}

/** Logos de marcas (hasta `max`, luego "+N"). */
export function SedeMarcas({
  marcas,
  max = 4,
}: {
  marcas: IMarcaRef[]
  max?: number
}) {
  if (marcas.length === 0) {
    return <span className="text-sm text-muted-foreground">—</span>
  }
  const visibles = marcas.slice(0, max)
  return (
    <div
      className="flex items-center gap-1"
      aria-label={marcas.map((m) => m.name).join(", ")}
    >
      {visibles.map((marca) => (
        <span
          key={marca.id}
          title={marca.name}
          className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border bg-white"
        >
          {marca.imageUrl ? (
            <Image
              src={marca.imageUrl}
              alt={marca.name}
              fill
              sizes="28px"
              className="object-contain p-0.5"
            />
          ) : (
            <span className="text-[10px] font-semibold">
              {marca.name.slice(0, 2)}
            </span>
          )}
        </span>
      ))}
      {marcas.length > max && (
        <span className="text-xs text-muted-foreground">
          +{marcas.length - max}
        </span>
      )}
    </div>
  )
}
