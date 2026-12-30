"use client"

import { SedeCards } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Cards"
import { SedeDeleteDialog } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Delete-Dialog"
import {
  SedeEmptyState,
  SedeSkeleton,
} from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Feedback"
import { SedeFilters } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Filters"
import { SedeFormDialog } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Form-Dialog"
import { SedeHeader } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Header"
import { SedeTable } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Table"
import {
  type SedePermissions,
  type SedeStatusFilter,
  type SedeTipoFilter,
  type SedeViewMode,
} from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import { useToggleActiveSede } from "@/hooks/mutations/use-sede.mutations"
import { useSedes } from "@/hooks/queries/use-sede"
import { type SedeType } from "@/types"
import { useMemo, useState } from "react"

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

export function SedeModule({ permissions }: { permissions: SedePermissions }) {
  const { data: sedes, isLoading, isError } = useSedes()
  const toggleActive = useToggleActiveSede()

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<SedeStatusFilter>("all")
  const [tipo, setTipo] = useState<SedeTipoFilter>("all")
  const [ciudad, setCiudad] = useState("all")
  const [view, setView] = useState<SedeViewMode>("table")

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<SedeType | null>(null)
  const [deleting, setDeleting] = useState<SedeType | null>(null)

  const ciudades = useMemo(
    () =>
      [...new Set((sedes ?? []).map((s) => s.ciudad).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b, "es")
      ),
    [sedes]
  )

  const filtered = useMemo(() => {
    const q = normalizar(search.trim())
    return (sedes ?? []).filter((sede) => {
      const matchesSearch =
        !q ||
        [sede.name, sede.codexHR, sede.address, sede.slug].some((v) =>
          normalizar(v).includes(q)
        )
      const matchesStatus =
        status === "all" || (status === "active") === sede.isActive
      const matchesTipo =
        tipo === "all" || (tipo === "taller") === sede.isTaller
      const matchesCiudad = ciudad === "all" || sede.ciudad === ciudad
      return matchesSearch && matchesStatus && matchesTipo && matchesCiudad
    })
  }, [sedes, search, status, tipo, ciudad])

  const hasFilters =
    search.trim().length > 0 ||
    status !== "all" ||
    tipo !== "all" ||
    ciudad !== "all"

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const actions = {
    permissions,
    onEdit: (sede: SedeType) => {
      setEditing(sede)
      setFormOpen(true)
    },
    onToggleActive: (sede: SedeType) =>
      toggleActive.mutate({ id: sede.id, isActive: !sede.isActive }),
    onDelete: setDeleting,
  }

  const clearFilters = () => {
    setSearch("")
    setStatus("all")
    setTipo("all")
    setCiudad("all")
  }

  return (
    <div className="flex flex-col gap-6">
      <SedeHeader />

      <SedeFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        tipo={tipo}
        onTipoChange={setTipo}
        ciudad={ciudad}
        onCiudadChange={setCiudad}
        ciudades={ciudades}
        view={view}
        onViewChange={setView}
        onCreate={permissions.create ? openCreate : undefined}
        total={sedes?.length ?? 0}
      />

      {isLoading ? (
        <SedeSkeleton view={view} />
      ) : isError ? (
        <div className="rounded-lg border border-dashed py-16 text-center text-destructive">
          Ocurrió un error al cargar las sedes.
        </div>
      ) : filtered.length === 0 ? (
        <SedeEmptyState
          hasFilters={hasFilters}
          onClearFilters={clearFilters}
          onCreate={permissions.create ? openCreate : undefined}
        />
      ) : view === "table" ? (
        <SedeTable sedes={filtered} {...actions} />
      ) : (
        <SedeCards sedes={filtered} {...actions} />
      )}

      {(permissions.create || permissions.update) && (
        <SedeFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          sede={editing}
        />
      )}

      {permissions.delete && (
        <SedeDeleteDialog
          open={Boolean(deleting)}
          onOpenChange={(open) => !open && setDeleting(null)}
          sede={deleting}
        />
      )}
    </div>
  )
}
