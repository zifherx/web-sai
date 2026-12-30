import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { type SedeViewMode } from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import { Building2, Plus } from "lucide-react"

export function SedeSkeleton({ view }: { view: SedeViewMode }) {
  if (view === "cards") {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full rounded-lg" />
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-md" />
      ))}
    </div>
  )
}

export function SedeEmptyState({
  hasFilters,
  onClearFilters,
  onCreate,
}: {
  hasFilters: boolean
  onClearFilters: () => void
  onCreate?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
      <Building2 className="h-10 w-10 text-muted-foreground" />
      <div className="space-y-1">
        <p className="font-medium">
          {hasFilters
            ? "No hay sedes con esos filtros"
            : "Todavía no hay sedes"}
        </p>
        <p className="text-sm text-muted-foreground">
          {hasFilters
            ? "Prueba ajustando la búsqueda, el estado, el tipo o la ciudad"
            : "Registra el primer concesionario o taller"}
        </p>
      </div>
      {hasFilters ? (
        <Button variant="outline" onClick={onClearFilters}>
          Limpiar filtros
        </Button>
      ) : (
        onCreate && (
          <Button onClick={onCreate}>
            <Plus className="h-4 w-4" />
            Nueva sede
          </Button>
        )
      )}
    </div>
  )
}
