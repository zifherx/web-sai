"use client"

import { CreateUsuarioDialog } from "@/app/(routes)/(cms)/cms/usuarios/_components/Create-Usuario-Dialog"
import { EditUsuarioDialog } from "@/app/(routes)/(cms)/cms/usuarios/_components/Edit-Usuario-Dialog"
import {
  RolesManager,
  type RolesManagerPermissions,
} from "@/app/(routes)/(cms)/cms/usuarios/_components/Roles-Manager"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSedes } from "@/hooks"
import { useRoles, useUsuarios } from "@/hooks/queries/use-usuarios"
import { ADMIN_ROL_KEY } from "@/shared/domain/authorization/system-roles"
import { type UsuarioItem } from "@/types"
import { Pencil, Plus } from "lucide-react"
import { useMemo, useState } from "react"

export type USUARIOS_VIEW_PROPS = {
  usuarioActualId: string
  permissions: {
    crearUsuario: boolean
    editarUsuario: boolean
    verRoles: boolean
    roles: RolesManagerPermissions
  }
}

export function UsuariosView({
  usuarioActualId,
  permissions,
}: USUARIOS_VIEW_PROPS) {
  const { data: usuarios, isLoading } = useUsuarios()
  const { data: roles } = useRoles(permissions.verRoles)
  const { data: sedes } = useSedes()
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<UsuarioItem | null>(null)

  const sedePorId = useMemo(
    () => new Map(sedes?.map((sede) => [sede.id, sede.name])),
    [sedes]
  )
  const rolPorKey = useMemo(
    () => new Map(roles?.map((rol) => [rol.key, rol])),
    [roles]
  )

  const columnas = permissions.editarUsuario ? 5 : 4

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Usuarios y permisos</h1>
          <p className="text-sm text-muted-foreground">
            Administra quién puede acceder al CMS, con qué rol y en qué sedes.
          </p>
        </div>
        {permissions.crearUsuario && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo usuario
          </Button>
        )}
      </div>

      <Tabs defaultValue="usuarios">
        <TabsList>
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          {permissions.verRoles && (
            <TabsTrigger value="roles">Roles y permisos</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="usuarios">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Sedes</TableHead>
                  {permissions.editarUsuario && (
                    <TableHead className="w-16 text-right">Acciones</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={columnas}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}

                {!isLoading && usuarios?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={columnas}
                      className="py-8 text-center text-muted-foreground"
                    >
                      Aún no hay usuarios registrados.
                    </TableCell>
                  </TableRow>
                )}

                {usuarios?.map((usuario) => {
                  const rol = rolPorKey.get(usuario.rol)
                  return (
                    <TableRow key={usuario.id}>
                      <TableCell className="font-medium">
                        {usuario.nombre}
                      </TableCell>
                      <TableCell>{usuario.email}</TableCell>
                      <TableCell>
                        {rol ? (
                          <Badge
                            variant={
                              rol.key === ADMIN_ROL_KEY
                                ? "default"
                                : "secondary"
                            }
                          >
                            {rol.name}
                          </Badge>
                        ) : roles ? (
                          <Badge variant="destructive">
                            Rol desconocido ({usuario.rol || "—"})
                          </Badge>
                        ) : (
                          <Badge variant="outline">{usuario.rol}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {usuario.sedeIds.length === 0 ? (
                          <span className="text-muted-foreground">
                            {rol?.sedeScoped ? "Sin sedes" : "Todas"}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {usuario.sedeIds.map((id) => (
                              <Badge key={id} variant="outline">
                                {sedePorId.get(id) ?? id}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      {permissions.editarUsuario && (
                        <TableCell className="text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Editar a ${usuario.nombre}`}
                            onClick={() => setEditing(usuario)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {permissions.verRoles && (
          <TabsContent value="roles">
            <RolesManager permissions={permissions.roles} />
          </TabsContent>
        )}
      </Tabs>

      {permissions.crearUsuario && (
        <CreateUsuarioDialog open={createOpen} onOpenChange={setCreateOpen} />
      )}
      {permissions.editarUsuario && (
        <EditUsuarioDialog
          usuario={editing}
          roles={roles}
          esUsuarioActual={editing?.id === usuarioActualId}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
    </div>
  )
}
