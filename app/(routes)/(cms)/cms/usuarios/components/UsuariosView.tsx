"use client"

import { CreateUsuarioDialog } from "@/components/modules/(auth)/Create-Usuario-Dialog"
import { RolesPermisosMatrix } from "@/components/modules/(auth)/Roles-Permitidos-Matrix"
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
import { ROL_USUARIO_BADGE } from "@/constants/roles.constants"
import { useSedes } from "@/hooks"
import { useUsuarios } from "@/hooks/queries/use-usuarios"
import { isRolUsuario, ROL_USUARIO_LABEL } from "@/shared/domain/rol-usuario"
import { Plus } from "lucide-react"
import { useMemo, useState } from "react"

export type USUARIOS_VIEW_PROPS = {
  puedeCrear: boolean
}

export function UsuariosView({ puedeCrear }: USUARIOS_VIEW_PROPS) {
  const { data: usuarios, isLoading } = useUsuarios()
  const { data: sedes } = useSedes()
  const [dialogOpen, setDialogOpen] = useState(false)

  const sedePorId = useMemo(
    () => new Map(sedes?.map((sede) => [sede.id, sede.name])),
    [sedes]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Usuarios y permisos</h1>
          <p className="text-sm text-muted-foreground">
            Administra quién puede acceder al CMS y con qué rol.
          </p>
        </div>
        {puedeCrear && (
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo usuario
          </Button>
        )}
      </div>

      <Tabs defaultValue="usuarios">
        <TabsList>
          <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
          <TabsTrigger value="roles">Roles y permisos</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Sede</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}

                {!isLoading && usuarios?.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-8 text-center text-muted-foreground"
                    >
                      Aún no hay usuarios registrados.
                    </TableCell>
                  </TableRow>
                )}

                {usuarios?.map((usuario) => {
                  const rol = isRolUsuario(usuario.rol) ? usuario.rol : null
                  return (
                    <TableRow key={usuario.id}>
                      <TableCell className="font-medium">
                        {usuario.nombre}
                      </TableCell>
                      <TableCell>{usuario.email}</TableCell>
                      <TableCell>
                        {rol ? (
                          <Badge variant={ROL_USUARIO_BADGE[rol]}>
                            {ROL_USUARIO_LABEL[rol]}
                          </Badge>
                        ) : (
                          <Badge variant="destructive">Rol desconocido</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {usuario.sedeId
                          ? (sedePorId.get(usuario.sedeId) ?? usuario.sedeId)
                          : "—"}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="roles">
          <RolesPermisosMatrix />
        </TabsContent>
      </Tabs>

      {puedeCrear && (
        <CreateUsuarioDialog open={dialogOpen} onOpenChange={setDialogOpen} />
      )}
    </div>
  )
}
