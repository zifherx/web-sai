import {
  createUsuarioSchema,
  updateUsuarioSchema,
} from "@/modules/auth/application/dto/create-usuario.dto"
import { describe, expect, it } from "vitest"

const SEDE_A = "65a1b2c3d4e5f6a7b8c9d0e1"
const SEDE_B = "65a1b2c3d4e5f6a7b8c9d0e2"
const base = {
  email: "persona@sai.pe",
  password: "clave-segura",
  nombre: "Persona SAI",
}

describe("createUsuarioSchema", () => {
  it("acepta cualquier clave de rol válida (los roles son dinámicos)", () => {
    for (const rol of ["admin", "editorLegal", "jefe-taller"]) {
      expect(createUsuarioSchema.safeParse({ ...base, rol }).success).toBe(true)
    }
  })

  it("rechaza claves de rol mal formadas", () => {
    for (const rol of ["", "A", "Admin", "1rol", "rol con espacios"]) {
      expect(createUsuarioSchema.safeParse({ ...base, rol }).success).toBe(
        false
      )
    }
  })

  it("sedeIds es opcional, se deduplica y valida ObjectId", () => {
    expect(createUsuarioSchema.parse({ ...base, rol: "sede" }).sedeIds).toEqual(
      []
    )
    expect(
      createUsuarioSchema.parse({
        ...base,
        rol: "sede",
        sedeIds: [SEDE_A, SEDE_B, SEDE_A],
      }).sedeIds
    ).toEqual([SEDE_A, SEDE_B])
    expect(
      createUsuarioSchema.safeParse({ ...base, rol: "sede", sedeIds: ["x"] })
        .success
    ).toBe(false)
  })

  it("exige contraseña de 8 caracteres", () => {
    expect(
      createUsuarioSchema.safeParse({
        ...base,
        rol: "editor",
        password: "corta",
      }).success
    ).toBe(false)
  })
})

describe("updateUsuarioSchema", () => {
  it("el nombre es opcional", () => {
    expect(
      updateUsuarioSchema.safeParse({ rol: "sede", sedeIds: [SEDE_A] }).success
    ).toBe(true)
  })
})
