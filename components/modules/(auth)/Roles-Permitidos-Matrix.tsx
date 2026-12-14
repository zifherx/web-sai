import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ACCION_LABEL,
  RECURSO_LABEL,
  ROL_USUARIO_DESCRIPCION,
} from "@/constants/roles.constants"
import { ROL_USUARIO_LABEL } from "@/shared/domain/rol-usuario"
import {
  ROLES,
  ROLES_USUARIO,
  type statement,
} from "@/shared/infrastructure/auth/permissions"

type Recurso = keyof typeof statement
const RECURSOS = Object.keys(RECURSO_LABEL) as Recurso[]

function accionesDe(rol: (typeof ROLES_USUARIO)[number], recurso: Recurso) {
  const statements = ROLES[rol].statements as Partial<
    Record<Recurso, readonly string[]>
  >
  return statements[recurso] ?? []
}

export function RolesPermisosMatrix() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROLES_USUARIO.map((rol) => (
          <div key={rol} className="rounded-lg border p-3">
            <p className="font-medium">{ROL_USUARIO_LABEL[rol]}</p>
            <p className="text-sm text-muted-foreground">
              {ROL_USUARIO_DESCRIPCION[rol]}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-48">Recurso</TableHead>
              {ROLES_USUARIO.map((rol) => (
                <TableHead key={rol} className="min-w-40">
                  {ROL_USUARIO_LABEL[rol]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {RECURSOS.map((recurso) => (
              <TableRow key={recurso}>
                <TableCell className="font-medium">
                  {RECURSO_LABEL[recurso]}
                </TableCell>
                {ROLES_USUARIO.map((rol) => {
                  const acciones = accionesDe(rol, recurso)
                  return (
                    <TableCell key={rol}>
                      {acciones.length === 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {acciones.map((accion) => (
                            <Badge key={accion} variant="outline">
                              {ACCION_LABEL[accion] ?? accion}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </TableCell>
                  )
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
