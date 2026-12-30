"use client"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type MediaFileType } from "@/types"
import {
  Copy,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

export interface MediaActionsProps {
  canUpdate: boolean
  canDelete: boolean
  onRename: (file: MediaFileType) => void
  onDelete: (file: MediaFileType) => void
}

export function MediaRowActions({
  file,
  canUpdate,
  canDelete,
  onRename,
  onDelete,
}: MediaActionsProps & { file: MediaFileType }) {
  const enUso = file.entityType !== "unassigned"
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label={`Acciones de ${file.fileName}`}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={async () => {
            await navigator.clipboard.writeText(file.fileUrl)
            toast.success("URL copiada")
          }}
        >
          <Copy className="h-4 w-4" />
          Copiar URL
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={file.fileUrl} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
            Abrir
          </a>
        </DropdownMenuItem>
        {canUpdate && (
          <DropdownMenuItem onClick={() => onRename(file)}>
            <Pencil className="h-4 w-4" />
            Renombrar
          </DropdownMenuItem>
        )}
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              disabled={enUso}
              onClick={() => onDelete(file)}
              className="text-destructive focus:text-destructive"
              title={
                enUso
                  ? "Está en uso: reemplázala en ese registro primero"
                  : undefined
              }
            >
              <Trash2 className="h-4 w-4" />
              {enUso ? "En uso" : "Eliminar"}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
