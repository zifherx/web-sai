"use client"

import {
  MediaDeleteDialog,
  MediaRenameDialog,
  MediaUploadDialog,
} from "@/app/(routes)/(cms)/cms/media/_components/Media-Dialogs"
import {
  MediaGrid,
  MediaTable,
} from "@/app/(routes)/(cms)/cms/media/_components/Media-Views"
import { MEDIA_ENTITY_LABEL } from "@/components/media/media-format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useSyncMediaLibrary } from "@/hooks/mutations/use-media.mutations"
import { useMediaFiles } from "@/hooks/queries/use-media"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  type IMediaFilters,
  type MediaEntityType,
  type MediaFileType,
} from "@/types"
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  LayoutGrid,
  RefreshCw,
  Search,
  Table2,
  Upload,
} from "lucide-react"
import { useState } from "react"

const PAGE_SIZE = 48
type UsoFilter =
  | "all"
  | "free"
  | "used"
  | Exclude<MediaEntityType, "unassigned">

function toFilters(
  uso: UsoFilter
): Pick<IMediaFilters, "entityType" | "assigned"> {
  if (uso === "all") return {}
  if (uso === "free") return { assigned: false }
  if (uso === "used") return { assigned: true }
  return { entityType: uso }
}

export interface MediaPermissions {
  create: boolean
  update: boolean
  delete: boolean
}

export function MediaModule({
  permissions,
}: {
  permissions: MediaPermissions
}) {
  const [search, setSearch] = useState("")
  const [uso, setUso] = useState<UsoFilter>("all")
  const [view, setView] = useState<"grid" | "table">("grid")
  const [page, setPage] = useState(0)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [renaming, setRenaming] = useState<MediaFileType | null>(null)
  const [deleting, setDeleting] = useState<MediaFileType | null>(null)
  const debouncedSearch = useDebouncedValue(search)
  const sync = useSyncMediaLibrary()

  const { data, isLoading, isError, isFetching } = useMediaFiles({
    search: debouncedSearch || undefined,
    ...toFilters(uso),
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  })
  const files = data?.data ?? []
  const total = data?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasFilters = search.trim().length > 0 || uso !== "all"

  const actions = {
    canUpdate: permissions.update,
    canDelete: permissions.delete,
    onRename: setRenaming,
    onDelete: setDeleting,
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">
          Biblioteca de medios
        </h1>
        <p className="text-base text-muted-foreground">
          Todas las imágenes del sitio, centralizadas desde UploadThing. Sube
          nuevas, reutilízalas en sedes, portadas, marcas o vehículos, y revisa
          cuáles están en uso antes de borrar.
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre de archivo..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(0)
              }}
              className="pl-8"
              aria-label="Buscar archivos"
            />
          </div>
          <Select
            value={uso}
            onValueChange={(v) => {
              setUso(v as UsoFilter)
              setPage(0)
            }}
          >
            <SelectTrigger className="w-full sm:w-48" aria-label="Uso">
              <SelectValue placeholder="Uso" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="free">Sin asignar</SelectItem>
              <SelectItem value="used">En uso</SelectItem>
              {(["sede", "portada", "marca", "vehiculo"] as const).map((t) => (
                <SelectItem key={t} value={t}>
                  {MEDIA_ENTITY_LABEL[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(v) => v && setView(v as "grid" | "table")}
            variant="outline"
          >
            <ToggleGroupItem value="grid" aria-label="Vista de cuadrícula">
              <LayoutGrid className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="table" aria-label="Vista de tabla">
              <Table2 className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
          {permissions.create && permissions.update && (
            <Button
              variant="outline"
              disabled={sync.isPending}
              onClick={() => sync.mutate()}
              title="Importa lo que ya está en UploadThing y detecta qué imágenes usa cada registro"
            >
              <RefreshCw
                className={sync.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"}
              />
              {sync.isPending ? "Sincronizando..." : "Sincronizar UploadThing"}
            </Button>
          )}
          {permissions.create && (
            <Button onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" />
              Subir imágenes
            </Button>
          )}
        </div>
      </div>

      {sync.data && sync.data.referenciasRotas.length > 0 && (
        <div
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {sync.data.referenciasRotas.length} registro(s) apuntan a imágenes que
          ya no existen en UploadThing (por ejemplo{" "}
          {sync.data.referenciasRotas
            .slice(0, 3)
            .map(
              (r) =>
                `${MEDIA_ENTITY_LABEL[r.entityType as MediaEntityType] ?? r.entityType} ${r.entityId.slice(-6)}`
            )
            .join(", ")}
          ). Revísalos y elige otra imagen.
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-destructive">
          Ocurrió un error al cargar la biblioteca.
        </div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center">
          <ImageOff className="h-10 w-10 text-muted-foreground" />
          <p className="font-medium">
            {hasFilters
              ? "Ningún archivo coincide con los filtros"
              : "La biblioteca está vacía"}
          </p>
          <p className="text-sm text-muted-foreground">
            {hasFilters
              ? "Prueba otra búsqueda o filtro"
              : "Sincroniza con UploadThing para importar las imágenes existentes, o sube nuevas"}
          </p>
        </div>
      ) : view === "grid" ? (
        <MediaGrid files={files} {...actions} />
      ) : (
        <MediaTable files={files} {...actions} />
      )}

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} de{" "}
            {total}
            {isFetching && " · actualizando..."}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {permissions.create && (
        <MediaUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />
      )}
      {permissions.update && (
        <MediaRenameDialog
          file={renaming}
          onOpenChange={(o) => !o && setRenaming(null)}
        />
      )}
      {permissions.delete && (
        <MediaDeleteDialog
          file={deleting}
          onOpenChange={(o) => !o && setDeleting(null)}
        />
      )}
    </div>
  )
}
