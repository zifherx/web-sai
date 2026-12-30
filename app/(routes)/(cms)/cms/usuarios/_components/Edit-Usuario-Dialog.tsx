"use client"

import { RolSelect } from "@/app/(routes)/(cms)/cms/usuarios/_components/Rol-Select"
import { SedesSelector } from "@/app/(routes)/(cms)/cms/usuarios/_components/Sedes-Selector"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"
import { useUpdateUsuario } from "@/hooks/mutations/use-usuarios.mutations"
import { type Rol, type UsuarioItem } from "@/types"
import { useState } from "react"

interface EditUsuarioDialogProps {
  usuario: UsuarioItem | null
  roles: Rol[] | undefined
  esUsuarioActual: boolean
  onOpenChange: (open: boolean) => void
}

/** Editar nombre, rol y sedes (O13 · U2). Al cambiar el acceso se cierran sus sesiones. */
export function EditUsuarioDialog({
  usuario,
  roles,
  esUsuarioActual,
  onOpenChange,
}: EditUsuarioDialogProps) {
  return (
    <Dialog open={usuario !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar usuario</DialogTitle>
          <DialogDescription>
            Si cambias el rol o las sedes, el usuario deberá iniciar sesión de
            nuevo para que el acceso nuevo aplique.
          </DialogDescription>
        </DialogHeader>
        {usuario && (
          <EditUsuarioForm
            key={usuario.id}
            usuario={usuario}
            roles={roles}
            esUsuarioActual={esUsuarioActual}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function EditUsuarioForm({
  usuario,
  roles,
  esUsuarioActual,
  onDone,
}: {
  usuario: UsuarioItem
  roles: Rol[] | undefined
  esUsuarioActual: boolean
  onDone: () => void
}) {
  const updateUsuario = useUpdateUsuario()
  const [nombre, setNombre] = useState(usuario.nombre)
  const [rol, setRol] = useState(usuario.rol)
  const [sedeIds, setSedeIds] = useState<string[]>(usuario.sedeIds)
  const [error, setError] = useState<string | null>(null)

  const rolSeleccionado = roles?.find((r) => r.key === rol)

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (nombre.trim().length < 2) return setError("Ingresa el nombre completo")
    if (rolSeleccionado?.sedeScoped && sedeIds.length === 0) {
      return setError("Este rol trabaja por sede: selecciona al menos una")
    }
    setError(null)
    updateUsuario.mutate(
      {
        id: usuario.id,
        nombre: nombre.trim(),
        rol,
        sedeIds: rolSeleccionado?.sedeScoped ? sedeIds : [],
      },
      { onSuccess: onDone }
    )
  }

  const disabled = updateUsuario.isPending

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field>
        <FieldLabel htmlFor="edit-nombre">Nombre completo</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="edit-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            disabled={disabled}
          />
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel htmlFor="edit-correo">Correo</FieldLabel>
        <InputGroup>
          <InputGroupInput id="edit-correo" value={usuario.email} disabled />
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel htmlFor="edit-rol">Rol</FieldLabel>
        <RolSelect
          id="edit-rol"
          roles={roles}
          value={rol}
          onChange={setRol}
          disabled={disabled || esUsuarioActual}
        />
        <FieldDescription>
          {esUsuarioActual
            ? "No puedes cambiar tu propio rol."
            : rolSeleccionado?.description}
        </FieldDescription>
      </Field>

      {rolSeleccionado?.sedeScoped && (
        <Field data-invalid={!!error && sedeIds.length === 0}>
          <FieldLabel>Sedes</FieldLabel>
          <SedesSelector
            value={sedeIds}
            onChange={setSedeIds}
            disabled={disabled}
            invalid={!!error && sedeIds.length === 0}
          />
        </Field>
      )}

      {error && <FieldError>{error}</FieldError>}

      <DialogFooter>
        <Button type="submit" disabled={disabled}>
          {disabled ? "Guardando..." : "Guardar cambios"}
        </Button>
      </DialogFooter>
    </form>
  )
}
