"use client"

import {
  type SedeStatusFilter,
  type SedeTipoFilter,
  type SedeViewMode,
} from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { LayoutGrid, Plus, Search, Table2 } from "lucide-react"

interface SedeFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  status: SedeStatusFilter
  onStatusChange: (value: SedeStatusFilter) => void
  tipo: SedeTipoFilter
  onTipoChange: (value: SedeTipoFilter) => void
  ciudad: string
  onCiudadChange: (value: string) => void
  ciudades: string[]
  view: SedeViewMode
  onViewChange: (value: SedeViewMode) => void
  onCreate?: () => void
  total: number
}

export function SedeFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  tipo,
  onTipoChange,
  ciudad,
  onCiudadChange,
  ciudades,
  view,
  onViewChange,
  onCreate,
  total,
}: SedeFiltersProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre, código o dirección..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8"
            aria-label="Buscar sedes"
          />
        </div>

        <Select
          value={status}
          onValueChange={(v) => onStatusChange(v as SedeStatusFilter)}
        >
          <SelectTrigger className="w-full sm:w-36" aria-label="Estado">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas ({total})</SelectItem>
            <SelectItem value="active">Activas</SelectItem>
            <SelectItem value="inactive">Inactivas</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={tipo}
          onValueChange={(v) => onTipoChange(v as SedeTipoFilter)}
        >
          <SelectTrigger className="w-full sm:w-40" aria-label="Tipo">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Ventas y taller</SelectItem>
            <SelectItem value="taller">Con taller</SelectItem>
            <SelectItem value="ventas">Solo ventas</SelectItem>
          </SelectContent>
        </Select>

        <Select value={ciudad} onValueChange={onCiudadChange}>
          <SelectTrigger className="w-full sm:w-40" aria-label="Ciudad">
            <SelectValue placeholder="Ciudad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las ciudades</SelectItem>
            {ciudades.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <ToggleGroup
          type="single"
          value={view}
          onValueChange={(v) => v && onViewChange(v as SedeViewMode)}
          variant="outline"
        >
          <ToggleGroupItem value="table" aria-label="Vista de tabla">
            <Table2 className="h-4 w-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="cards" aria-label="Vista de tarjetas">
            <LayoutGrid className="h-4 w-4" />
          </ToggleGroupItem>
        </ToggleGroup>

        {onCreate && (
          <Button onClick={onCreate} className="cursor-pointer">
            <Plus className="h-4 w-4" />
            Nueva sede
          </Button>
        )}
      </div>
    </div>
  )
}
