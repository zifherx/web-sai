"use client"

import { type SedeItemActions } from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type SedeType } from "@/types"
import {
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Power,
  PowerOff,
  Trash2,
} from "lucide-react"

export function SedeRowActions({
  sede,
  permissions,
  onEdit,
  onToggleActive,
  onDelete,
}: SedeItemActions & { sede: SedeType }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 cursor-pointer"
          aria-label={`Acciones de ${sede.name}`}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {permissions.update && (
          <>
            <DropdownMenuItem onClick={() => onEdit(sede)}>
              <Pencil className="h-4 w-4" />
              Editar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleActive(sede)}>
              {sede.isActive ? (
                <>
                  <PowerOff className="h-4 w-4" />
                  Desactivar
                </>
              ) : (
                <>
                  <Power className="h-4 w-4" />
                  Activar
                </>
              )}
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem asChild>
          <a href={sede.linkHowArrived} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
            Ver en Google Maps
          </a>
        </DropdownMenuItem>
        {permissions.delete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(sede)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Eliminar
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
