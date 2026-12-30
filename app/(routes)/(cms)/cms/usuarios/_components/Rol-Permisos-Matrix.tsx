"use client"

import {
  ACCION_LABEL,
  ACCIONES_MATRIZ,
  RECURSO_GRUPOS,
  RECURSO_LABEL,
} from "@/constants/roles.constants"
import { cn } from "@/lib/utils"
import {
  type PermissionSet,
  type Recurso,
  statement,
} from "@/shared/domain/authorization/permission-statement"

interface RolPermisosMatrixProps {
  value: PermissionSet
  onChange?: (value: PermissionSet) => void
  readOnly?: boolean
}

function accionesValidas(recurso: Recurso): readonly string[] {
  return statement[recurso]
}

/** Matriz recurso × acción. Solo muestra casillas para las acciones que existen en cada recurso. */
export function RolPermisosMatrix({
  value,
  onChange,
  readOnly,
}: RolPermisosMatrixProps) {
  const disabled = readOnly || !onChange

  function concedidas(recurso: Recurso): readonly string[] {
    return (value[recurso] ?? []) as readonly string[]
  }

  function setRecurso(recurso: Recurso, acciones: string[]) {
    if (!onChange) return
    const validas = accionesValidas(recurso)
    // `read` es requisito de las demás acciones: sin ver no se puede editar.
    let next = validas.filter((a) => acciones.includes(a))
    if (next.length > 0 && !next.includes("read") && validas.includes("read")) {
      next = ["read", ...next]
    }
    const copia: Record<string, readonly string[]> = { ...value }
    if (next.length === 0) delete copia[recurso]
    else copia[recurso] = next
    onChange(copia as PermissionSet)
  }

  function toggle(recurso: Recurso, accion: string) {
    const actuales = concedidas(recurso)
    if (actuales.includes(accion)) {
      // Quitar `read` quita todo el recurso.
      setRecurso(
        recurso,
        accion === "read" ? [] : actuales.filter((a) => a !== accion)
      )
    } else {
      setRecurso(recurso, [...actuales, accion])
    }
  }

  function toggleFila(recurso: Recurso) {
    const todas = accionesValidas(recurso)
    const completas = concedidas(recurso).length === todas.length
    setRecurso(recurso, completas ? [] : [...todas])
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="min-w-48 px-3 py-2 text-left font-medium">
              Recurso
            </th>
            {ACCIONES_MATRIZ.map((accion) => (
              <th key={accion} className="px-2 py-2 text-center font-medium">
                {ACCION_LABEL[accion]}
              </th>
            ))}
            {!disabled && (
              <th className="px-2 py-2 text-center font-medium">Todo</th>
            )}
          </tr>
        </thead>
        <tbody>
          {RECURSO_GRUPOS.map((grupo) => (
            <GrupoRows
              key={grupo.label}
              label={grupo.label}
              recursos={grupo.recursos}
              disabled={disabled}
              concedidas={concedidas}
              onToggle={toggle}
              onToggleFila={toggleFila}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function GrupoRows({
  label,
  recursos,
  disabled,
  concedidas,
  onToggle,
  onToggleFila,
}: {
  label: string
  recursos: Recurso[]
  disabled: boolean
  concedidas: (recurso: Recurso) => readonly string[]
  onToggle: (recurso: Recurso, accion: string) => void
  onToggleFila: (recurso: Recurso) => void
}) {
  const columnas = ACCIONES_MATRIZ.length + 1 + (disabled ? 0 : 1)
  return (
    <>
      <tr className="border-t bg-muted/30">
        <td
          colSpan={columnas}
          className="px-3 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
        >
          {label}
        </td>
      </tr>
      {recursos.map((recurso) => {
        const validas = accionesValidas(recurso)
        const actuales = concedidas(recurso)
        return (
          <tr key={recurso} className="border-t">
            <td className="px-3 py-2 font-medium">{RECURSO_LABEL[recurso]}</td>
            {ACCIONES_MATRIZ.map((accion) => (
              <td key={accion} className="px-2 py-2 text-center">
                {validas.includes(accion) ? (
                  <input
                    type="checkbox"
                    aria-label={`${ACCION_LABEL[accion]} ${RECURSO_LABEL[recurso]}`}
                    className={cn(
                      "size-4 accent-blue-custom-500",
                      disabled ? "cursor-default" : "cursor-pointer"
                    )}
                    checked={actuales.includes(accion)}
                    disabled={disabled}
                    onChange={() => onToggle(recurso, accion)}
                  />
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
            ))}
            {!disabled && (
              <td className="px-2 py-2 text-center">
                <input
                  type="checkbox"
                  aria-label={`Todos los permisos de ${RECURSO_LABEL[recurso]}`}
                  className="size-4 cursor-pointer accent-blue-custom-500"
                  checked={actuales.length === validas.length}
                  onChange={() => onToggleFila(recurso)}
                />
              </td>
            )}
          </tr>
        )
      })}
    </>
  )
}
