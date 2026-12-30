import {
  can,
  fullPermissions,
  normalizePermissions,
  RECURSOS,
  statement,
} from "@/shared/domain/authorization/permission-statement"
import {
  resolveSedeFilter,
  scopeAllows,
} from "@/shared/domain/authorization/sede-scope"
import { SYSTEM_ROLES } from "@/shared/domain/authorization/system-roles"
import { describe, expect, it } from "vitest"

const rol = (key: string) => {
  const def = SYSTEM_ROLES.find((r) => r.key === key)
  if (!def) throw new Error(`rol ${key} no definido`)
  return def
}

describe("can()", () => {
  it("exige todas las acciones pedidas", () => {
    const set = { legalPage: ["read", "update"] as const }
    expect(can(set, { legalPage: ["read"] })).toBe(true)
    expect(can(set, { legalPage: ["read", "publish"] })).toBe(false)
    expect(can(set, { legalPage: ["read"], marca: ["read"] })).toBe(false)
  })

  it("sin permisos o pedido vacío → false", () => {
    expect(can(null, { marca: ["read"] })).toBe(false)
    expect(can(fullPermissions(), {})).toBe(false)
  })
})

describe("normalizePermissions()", () => {
  it("descarta recursos y acciones desconocidos, deduplica y ordena como el catálogo", () => {
    expect(
      normalizePermissions({
        marca: ["update", "read", "read", "volar"],
        inventado: ["read"],
        cita: [],
      })
    ).toEqual({ marca: ["read", "update"] })
  })
})

/**
 * T1 · Contrato de la matriz: los roles de sistema migrados a la BD conservan
 * exactamente los permisos que tenían en código antes de los roles dinámicos.
 */
describe("T1 · contrato de los roles de sistema", () => {
  it("admin tiene todo el catálogo", () => {
    expect(rol("admin").permissions).toEqual(fullPermissions())
    for (const recurso of RECURSOS) {
      expect(
        can(rol("admin").permissions, { [recurso]: statement[recurso] })
      ).toBe(true)
    }
  })

  it("editor: contenido del catálogo, legal solo lectura, sin leads ni usuarios", () => {
    const p = rol("editor").permissions
    expect(can(p, { portada: ["read", "create", "update", "delete"] })).toBe(
      true
    )
    expect(can(p, { marca: ["delete"] })).toBe(false)
    expect(can(p, { sede: ["read", "update"] })).toBe(true)
    expect(can(p, { sede: ["create"] })).toBe(false)
    expect(can(p, { legalPage: ["update"] })).toBe(false)
    expect(can(p, { cita: ["read"] })).toBe(false)
    expect(can(p, { usuario: ["read"] })).toBe(false)
    expect(can(p, { rol: ["read"] })).toBe(false)
  })

  it("editorLegal: legal completo salvo eliminar promociones", () => {
    const p = rol("editorLegal").permissions
    expect(
      can(p, { legalPage: ["read", "update", "publish", "restore"] })
    ).toBe(true)
    expect(can(p, { legalPromotion: ["create", "publish"] })).toBe(true)
    expect(can(p, { legalPromotion: ["delete"] })).toBe(false)
    expect(can(p, { media: ["read", "create"] })).toBe(true)
    expect(can(p, { media: ["delete"] })).toBe(false)
  })

  it("sede: lectura de leads y catálogo, trabaja por sede", () => {
    const def = rol("sede")
    expect(def.sedeScoped).toBe(true)
    expect(
      can(def.permissions, {
        cita: ["read"],
        cotizacion: ["read"],
        reclamo: ["read"],
      })
    ).toBe(true)
    expect(can(def.permissions, { leadCorporativo: ["read"] })).toBe(false)
    expect(can(def.permissions, { vehiculo: ["update"] })).toBe(false)
  })

  it("entre los roles con acceso a leads, solo admin ve todas las sedes", () => {
    const conLeads = SYSTEM_ROLES.filter((r) =>
      can(r.permissions, { cita: ["read"] })
    )
    expect(conLeads.map((r) => [r.key, r.sedeScoped])).toEqual([
      ["admin", false],
      ["sede", true],
    ])
  })
})

describe("Alcance por sede (A1)", () => {
  const scope = { sedeIds: ["s1", "s2"] }

  it("sin alcance todo está permitido", () => {
    expect(scopeAllows(null, "s9")).toBe(true)
    expect(resolveSedeFilter(null, undefined)).toBeUndefined()
    expect(resolveSedeFilter(null, "s9")).toEqual(["s9"])
  })

  it("con alcance solo sus sedes", () => {
    expect(scopeAllows(scope, "s1")).toBe(true)
    expect(scopeAllows(scope, "s9")).toBe(false)
    expect(scopeAllows(scope, "")).toBe(false)
    expect(resolveSedeFilter(scope, undefined)).toEqual(["s1", "s2"])
    expect(resolveSedeFilter(scope, "s2")).toEqual(["s2"])
    expect(resolveSedeFilter(scope, "s9")).toEqual([])
  })

  it("rol por sede sin sedes asignadas no ve nada", () => {
    expect(resolveSedeFilter({ sedeIds: [] }, undefined)).toEqual([])
  })
})
