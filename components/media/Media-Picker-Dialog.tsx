"use client"

import { formatBytes } from "@/components/media/media-format"
import { MediaThumb } from "@/components/media/Media-Thumb"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRefreshMediaAfterUpload } from "@/hooks/mutations/use-media.mutations"
import { useMediaFiles } from "@/hooks/queries/use-media"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { toastError } from "@/lib/toast-helpers"
import { UploadDropzone } from "@/lib/uploadthing"
import { cn } from "@/lib/utils"
import { type MediaFileType } from "@/types"
import { Check, Search } from "lucide-react"
import { useState } from "react"

const PAGE = 24

export interface MediaSelection {
  url: string
  mediaFileId: string | null
}

interface MediaPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (selection: MediaSelection) => void
  title?: string
}

export function MediaPickerDialog({
  open,
  onOpenChange,
  onSelect,
  title = "Elegir imagen",
}: MediaPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Elige una imagen de la biblioteca o sube una nueva.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <MediaPickerBody
            onSelect={(selection) => {
              onSelect(selection)
              onOpenChange(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function MediaPickerBody({
  onSelect,
}: {
  onSelect: (selection: MediaSelection) => void
}) {
  const [tab, setTab] = useState("biblioteca")
  const [search, setSearch] = useState("")
  const [soloLibres, setSoloLibres] = useState(false)
  const [limit, setLimit] = useState(PAGE)
  const [selected, setSelected] = useState<MediaFileType | null>(null)
  const debouncedSearch = useDebouncedValue(search)
  const refresh = useRefreshMediaAfterUpload()

  const { data, isLoading, isFetching } = useMediaFiles({
    search: debouncedSearch || undefined,
    assigned: soloLibres ? false : undefined,
    limit,
  })
  const files = (data?.data ?? []).filter((f) =>
    f.fileType.startsWith("image/")
  )

  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="flex min-h-0 flex-1 flex-col"
    >
      <TabsList>
        <TabsTrigger value="biblioteca">Biblioteca</TabsTrigger>
        <TabsTrigger value="subir">Subir nueva</TabsTrigger>
      </TabsList>

      <TabsContent
        value="biblioteca"
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre de archivo..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setLimit(PAGE)
              }}
              className="pl-8"
              aria-label="Buscar en la biblioteca"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-blue-custom-500"
              checked={soloLibres}
              onChange={(e) => setSoloLibres(e.target.checked)}
            />
            Solo sin asignar
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full" />
              ))}
            </div>
          ) : files.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No hay imágenes que coincidan. Prueba otra búsqueda o sube una
              nueva.
            </p>
          ) : (
            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              role="listbox"
              aria-label="Imágenes"
            >
              {files.map((file) => {
                const isSelected = selected?.id === file.id
                return (
                  <button
                    key={file.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelected(file)}
                    onDoubleClick={() =>
                      onSelect({ url: file.fileUrl, mediaFileId: file.id })
                    }
                    className={cn(
                      "group relative rounded-lg border p-1.5 text-left transition hover:border-blue-custom-500",
                      isSelected &&
                        "border-2 border-blue-custom-500 ring-2 ring-sky-custom-500/40"
                    )}
                  >
                    <MediaThumb
                      url={file.fileUrl}
                      alt={file.fileName}
                      fileType={file.fileType}
                      className="aspect-square w-full"
                    />
                    <p className="mt-1 truncate text-xs font-medium">
                      {file.fileName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatBytes(file.fileSize)}
                      {file.entityType !== "unassigned" && " · en uso"}
                    </p>
                    {isSelected && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-custom-500 text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
          {data && data.total > files.length && limit < data.total && (
            <div className="flex justify-center py-3">
              <Button
                type="button"
                variant="outline"
                disabled={isFetching}
                onClick={() => setLimit((l) => l + PAGE)}
              >
                {isFetching ? "Cargando..." : "Cargar más"}
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            disabled={!selected}
            onClick={() =>
              selected &&
              onSelect({ url: selected.fileUrl, mediaFileId: selected.id })
            }
          >
            Usar imagen seleccionada
          </Button>
        </DialogFooter>
      </TabsContent>

      <TabsContent value="subir">
        <UploadDropzone
          endpoint="imageUploader"
          className="ut-button:bg-blue-custom-500 ut-label:text-blue-custom-500 border-blue-custom-500"
          onClientUploadComplete={async (res) => {
            const file = res?.[0]
            const url = file?.ufsUrl
            await refresh()
            if (url) {
              onSelect({
                url,
                mediaFileId:
                  (file.serverData as { mediaFileId?: string } | undefined)
                    ?.mediaFileId ?? null,
              })
            }
          }}
          onUploadError={(error) => {
            toastError.generic(`Error al subir la imagen: ${error.message}`)
          }}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          JPG, PNG, WebP o AVIF de hasta 4 MB. Queda guardada en la biblioteca.
        </p>
      </TabsContent>
    </Tabs>
  )
}
