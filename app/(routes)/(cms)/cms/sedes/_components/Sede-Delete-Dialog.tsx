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
  useDeleteSede,
  useToggleActiveSede,
} from "@/hooks/mutations/use-sede.mutations"
import { getApiErrorMessage, getApiStatus } from "@/lib/http/api-error"
import { type SedeType } from "@/types"
import { AlertTriangle } from "lucide-react"
import { useState } from "react"

interface SedeDeleteDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sede: SedeType | null
}

/**
 * Eliminar es permanente. Si la sede tiene citas, cotizaciones, reclamos o
 * usuarios, el API responde 409 y aquí se ofrece desactivarla.
 */
export function SedeDeleteDialog({
  open,
  onOpenChange,
  sede,
}: SedeDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {sede && (
          <SedeDeleteBody
            key={sede.id}
            sede={sede}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function SedeDeleteBody({
  sede,
  onDone,
}: {
  sede: SedeType
  onDone: () => void
}) {
  const [confirmText, setConfirmText] = useState("")
  const [enUso, setEnUso] = useState<string | null>(null)
  const deleteMutation = useDeleteSede()
  const toggleActive = useToggleActiveSede()

  const isConfirmed = confirmText.trim() === sede.name

  function handleDelete() {
    deleteMutation.mutate(sede.id, {
      onSuccess: onDone,
      onError: (error) => {
        setEnUso(
          getApiStatus(error) === 409
            ? (getApiErrorMessage(error) ??
                "La sede tiene registros asociados.")
            : (getApiErrorMessage(error) ?? "No se pudo eliminar la sede.")
        )
      },
    })
  }

  return (
    <>
      <DialogHeader>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </div>
        <DialogTitle className="pt-2">Eliminar sede</DialogTitle>
        <DialogDescription>
          Esta acción es <strong>permanente</strong>. Si la sede solo deja de
          atender, es mejor <strong>desactivarla</strong>: se oculta del sitio y
          conserva su historial.
        </DialogDescription>
      </DialogHeader>

      {enUso ? (
        <p
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {enUso}
        </p>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="confirm-sede">
            Escribe <strong>{sede.name}</strong> para confirmar
          </Label>
          <Input
            id="confirm-sede"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
          />
        </div>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancelar
        </Button>
        {sede.isActive && (
          <Button
            type="button"
            variant="secondary"
            disabled={toggleActive.isPending}
            onClick={() =>
              toggleActive.mutate(
                { id: sede.id, isActive: false },
                { onSuccess: onDone }
              )
            }
          >
            Desactivar
          </Button>
        )}
        {!enUso && (
          <Button
            type="button"
            variant="destructive"
            disabled={!isConfirmed || deleteMutation.isPending}
            onClick={handleDelete}
          >
            {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
          </Button>
        )}
      </DialogFooter>
    </>
  )
}
