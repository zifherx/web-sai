"use client"

import { CreateRolDialog } from "@/app/(routes)/(cms)/cms/usuarios/_components/Create-Rol-Dialog"
import { RolEditor } from "@/app/(routes)/(cms)/cms/usuarios/_components/Rol-Editor"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRoles } from "@/hooks/queries/use-usuarios"
import { cn } from "@/lib/utils"
import { Plus } from "lucide-react"
import { useState } from "react"

export interface RolesManagerPermissions {
  create: boolean
  update: boolean
  delete: boolean
}

/** Pestaña «Roles y permisos»: lista de roles + matriz editable del seleccionado. */
export function RolesManager({
  permissions,
}: {
  permissions: RolesManagerPermissions
}) {
  const { data: roles, isLoading } = useRoles()
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)

  const selected =
    roles?.find((r) => r.key === selectedKey) ?? roles?.[0] ?? null

  if (isLoading) return <Skeleton className="h-96 w-full" />
  if (!roles) return null

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <aside className="space-y-2">
        {permissions.create && (
          <Button className="w-full" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo rol
          </Button>
        )}
        <nav className="flex flex-col gap-1" aria-label="Roles">
          {roles.map((rol) => (
            <button
              key={rol.key}
              type="button"
              onClick={() => setSelectedKey(rol.key)}
              aria-current={selected?.key === rol.key}
              className={cn(
                "rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                selected?.key === rol.key && "border-blue-custom-500 bg-muted"
              )}
            >
              <span className="block font-medium">{rol.name}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {rol.system && <Badge variant="secondary">Sistema</Badge>}
                {rol.sedeScoped && <Badge variant="outline">Por sede</Badge>}
                <Badge variant="outline">{rol.usuarios} usuario(s)</Badge>
              </span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="min-w-0 rounded-lg border p-4">
        {selected && (
          <RolEditor
            key={`${selected.key}:${selected.lockVersion}`}
            rol={selected}
            canUpdate={permissions.update}
            canDelete={permissions.delete}
            onDeleted={() => setSelectedKey(null)}
          />
        )}
      </section>

      {permissions.create && (
        <CreateRolDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          roles={roles}
          onCreated={setSelectedKey}
        />
      )}
    </div>
  )
}
