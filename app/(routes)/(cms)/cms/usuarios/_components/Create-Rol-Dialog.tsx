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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"
import { Switch } from "@/components/ui/switch"
import { useCreateRol } from "@/hooks/mutations/use-usuarios.mutations"
import { type Rol } from "@/types"
import { useState } from "react"

const KEY_REGEX = /^[a-z][a-zA-Z0-9-]{1,39}$/

function toKey(name: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
  return /^[a-z]/.test(base) ? base : `rol-${base}`.slice(0, 40)
}

interface CreateRolDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  roles: Rol[]
  onCreated: (key: string) => void
}

/** Nuevo rol, opcionalmente copiando los permisos de uno existente. */
export function CreateRolDialog({
  open,
  onOpenChange,
  roles,
  onCreated,
}: CreateRolDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo rol</DialogTitle>
          <DialogDescription>
            Después de crearlo podrás ajustar sus permisos en la matriz.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <CreateRolForm
            roles={roles}
            onCreated={(key) => {
              onOpenChange(false)
              onCreated(key)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function CreateRolForm({
  roles,
  onCreated,
}: {
  roles: Rol[]
  onCreated: (key: string) => void
}) {
  const createRol = useCreateRol()
  const [name, setName] = useState("")
  const [key, setKey] = useState("")
  const [keyTouched, setKeyTouched] = useState(false)
  const [description, setDescription] = useState("")
  const [baseKey, setBaseKey] = useState("")
  const [sedeScoped, setSedeScoped] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const effectiveKey = keyTouched ? key : toKey(name)

  function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2) return setError("Ingresa el nombre del rol")
    if (!KEY_REGEX.test(effectiveKey)) {
      return setError(
        "La clave usa entre 2 y 40 caracteres: letras, números o guiones, empezando por minúscula"
      )
    }
    setError(null)
    const base = roles.find((r) => r.key === baseKey)
    createRol.mutate(
      {
        key: effectiveKey,
        name: name.trim(),
        description: description.trim(),
        sedeScoped,
        permissions: base?.permissions ?? {},
      },
      { onSuccess: (rol) => onCreated(rol.key) }
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field>
        <FieldLabel htmlFor="nuevo-rol-nombre">Nombre</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="nuevo-rol-nombre"
            placeholder="Jefe de taller"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
          />
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel htmlFor="nuevo-rol-clave">Clave</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="nuevo-rol-clave"
            value={effectiveKey}
            onChange={(e) => {
              setKeyTouched(true)
              setKey(e.target.value)
            }}
            maxLength={40}
          />
        </InputGroup>
        <FieldDescription>
          Identificador interno; no se puede cambiar después.
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel htmlFor="nuevo-rol-descripcion">Descripción</FieldLabel>
        <InputGroup>
          <InputGroupInput
            id="nuevo-rol-descripcion"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={240}
          />
        </InputGroup>
      </Field>

      <Field>
        <FieldLabel htmlFor="nuevo-rol-base">Copiar permisos de</FieldLabel>
        <select
          id="nuevo-rol-base"
          value={baseKey}
          onChange={(e) => {
            setBaseKey(e.target.value)
            const base = roles.find((r) => r.key === e.target.value)
            if (base) setSedeScoped(base.sedeScoped)
          }}
          className="h-10 rounded-lg border px-3 text-sm"
        >
          <option value="">Ninguno (sin permisos)</option>
          {roles.map((rol) => (
            <option key={rol.key} value={rol.key}>
              {rol.name}
            </option>
          ))}
        </select>
      </Field>

      <Field orientation="horizontal" className="items-center gap-3">
        <Switch
          id="nuevo-rol-sede"
          checked={sedeScoped}
          onCheckedChange={setSedeScoped}
        />
        <FieldLabel htmlFor="nuevo-rol-sede">Trabaja por sede</FieldLabel>
      </Field>

      {error && <FieldError>{error}</FieldError>}

      <DialogFooter>
        <Button type="submit" disabled={createRol.isPending}>
          {createRol.isPending ? "Creando..." : "Crear rol"}
        </Button>
      </DialogFooter>
    </form>
  )
}
