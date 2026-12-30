"use client"

import { RolPermisosMatrix } from "@/app/(routes)/(cms)/cms/usuarios/_components/Rol-Permisos-Matrix"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupInput } from "@/components/ui/input-group"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  useDeleteRol,
  useUpdateRol,
} from "@/hooks/mutations/use-usuarios.mutations"
import { type PermissionSet } from "@/shared/domain/authorization/permission-statement"
import { type Rol } from "@/types"
import { Lock, Save, Trash2 } from "lucide-react"
import { useState } from "react"

interface RolEditorProps {
  rol: Rol
  canUpdate: boolean
  canDelete: boolean
  onDeleted: () => void
}

/**
 * Editor de un rol. El padre lo monta con `key={rol.key + rol.lockVersion}`,
 * así que el estado local se reinicia cuando llega una versión nueva del servidor.
 */
export function RolEditor({
  rol,
  canUpdate,
  canDelete,
  onDeleted,
}: RolEditorProps) {
  const updateRol = useUpdateRol()
  const deleteRol = useDeleteRol()

  const [name, setName] = useState(rol.name)
  const [description, setDescription] = useState(rol.description)
  const [sedeScoped, setSedeScoped] = useState(rol.sedeScoped)
  const [permissions, setPermissions] = useState<PermissionSet>(rol.permissions)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const editable = canUpdate && rol.editable
  const dirty =
    name !== rol.name ||
    description !== rol.description ||
    sedeScoped !== rol.sedeScoped ||
    JSON.stringify(permissions) !== JSON.stringify(rol.permissions)

  function save() {
    updateRol.mutate({
      key: rol.key,
      name: name.trim(),
      description: description.trim(),
      sedeScoped,
      permissions,
      lockVersion: rol.lockVersion,
    })
  }

  function reset() {
    setName(rol.name)
    setDescription(rol.description)
    setSedeScoped(rol.sedeScoped)
    setPermissions(rol.permissions)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{rol.name}</h2>
            {rol.system && <Badge variant="secondary">Sistema</Badge>}
            {rol.sedeScoped && <Badge variant="outline">Por sede</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">
            Clave: <code>{rol.key}</code> · {rol.usuarios} usuario(s)
            {rol.updatedAt &&
              ` · Modificado el ${new Date(rol.updatedAt).toLocaleString("es-PE")}`}
          </p>
        </div>

        <div className="flex gap-2">
          {canDelete && rol.deletable && (
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              disabled={deleteRol.isPending}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar
            </Button>
          )}
          {editable && (
            <>
              <Button
                variant="ghost"
                onClick={reset}
                disabled={!dirty || updateRol.isPending}
              >
                Descartar
              </Button>
              <Button
                onClick={save}
                disabled={
                  !dirty || updateRol.isPending || name.trim().length < 2
                }
              >
                <Save className="mr-2 h-4 w-4" />
                {updateRol.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </>
          )}
        </div>
      </div>

      {!rol.editable && (
        <p className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
          <Lock className="h-4 w-4" />
          El Administrador siempre tiene todos los permisos: no se puede editar
          ni eliminar, para que el sistema nunca se quede sin acceso.
        </p>
      )}

      {editable && (
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="rol-nombre">Nombre</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="rol-nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
              />
            </InputGroup>
          </Field>
          <Field orientation="horizontal" className="items-center gap-3">
            <Switch
              id="rol-sede"
              checked={sedeScoped}
              onCheckedChange={setSedeScoped}
            />
            <div>
              <FieldLabel htmlFor="rol-sede">Trabaja por sede</FieldLabel>
              <FieldDescription>
                Sus usuarios solo ven las citas, cotizaciones y reclamos de sus
                sedes asignadas.
              </FieldDescription>
            </div>
          </Field>
          <Field className="md:col-span-2">
            <FieldLabel htmlFor="rol-descripcion">Descripción</FieldLabel>
            <Textarea
              id="rol-descripcion"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={240}
              rows={2}
            />
          </Field>
        </div>
      )}

      {!editable && rol.description && (
        <p className="text-sm text-muted-foreground">{rol.description}</p>
      )}

      <RolPermisosMatrix
        value={permissions}
        onChange={editable ? setPermissions : undefined}
        readOnly={!editable}
      />

      {editable && (
        <p className="text-xs text-muted-foreground">
          Los cambios aplican a los usuarios con este rol en menos de un minuto,
          sin cerrar su sesión. «Ver» es requisito de las demás acciones.
        </p>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar el rol «{rol.name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              {rol.usuarios > 0
                ? `Tiene ${rol.usuarios} usuario(s) asignado(s): reasígnalos antes de eliminarlo.`
                : "Esta acción no se puede deshacer."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={rol.usuarios > 0}
              onClick={() =>
                deleteRol.mutate(rol.key, { onSuccess: onDeleted })
              }
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
