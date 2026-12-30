"use client"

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
import { Label } from "@/components/ui/label"
import {
  useDeleteMediaFile,
  useRefreshMediaAfterUpload,
  useRenameMediaFile,
} from "@/hooks/mutations/use-media.mutations"
import { toastError, toastSuccess } from "@/lib/toast-helpers"
import { UploadDropzone } from "@/lib/uploadthing"
import { type MediaFileType } from "@/types"
import { useState } from "react"

export function MediaUploadDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const refresh = useRefreshMediaAfterUpload()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Subir imágenes</DialogTitle>
          <DialogDescription>
            Hasta 10 imágenes de 4 MB. Quedan en la biblioteca, sin asignar,
            listas para usarse en sedes, portadas, marcas o vehículos.
          </DialogDescription>
        </DialogHeader>
        <UploadDropzone
          endpoint="mediaLibrary"
          onClientUploadComplete={async (res) => {
            await refresh()
            toastSuccess.generic(
              "Imágenes subidas",
              `${res.length} archivo(s) en la biblioteca`
            )
            onOpenChange(false)
          }}
          onUploadError={(error) => {
            toastError.generic(`Error al subir: ${error.message}`)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

export function MediaRenameDialog({
  file,
  onOpenChange,
}: {
  file: MediaFileType | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={file !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Renombrar archivo</DialogTitle>
          <DialogDescription>
            Cambia el nombre visible; la URL no cambia.
          </DialogDescription>
        </DialogHeader>
        {file && (
          <RenameForm
            key={file.id}
            file={file}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function RenameForm({
  file,
  onDone,
}: {
  file: MediaFileType
  onDone: () => void
}) {
  const rename = useRenameMediaFile()
  const [name, setName] = useState(file.fileName)
  const valid = name.trim().length > 0 && name.trim() !== file.fileName
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (valid)
          rename.mutate(
            { id: file.id, fileName: name.trim() },
            { onSuccess: onDone }
          )
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="media-nombre">Nombre</Label>
        <Input
          id="media-nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={255}
        />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!valid || rename.isPending}>
          {rename.isPending ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function MediaDeleteDialog({
  file,
  onOpenChange,
}: {
  file: MediaFileType | null
  onOpenChange: (open: boolean) => void
}) {
  const remove = useDeleteMediaFile()
  return (
    <Dialog open={file !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Eliminar archivo</DialogTitle>
          <DialogDescription>
            Se borra de UploadThing y de la biblioteca. Si alguna página usa
            esta URL fuera del CMS, dejará de verse.
          </DialogDescription>
        </DialogHeader>
        {file && (
          <p className="truncate text-sm font-medium">{file.fileName}</p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!file || remove.isPending}
            onClick={() =>
              file &&
              remove.mutate(file.id, { onSuccess: () => onOpenChange(false) })
            }
          >
            {remove.isPending ? "Eliminando..." : "Eliminar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
