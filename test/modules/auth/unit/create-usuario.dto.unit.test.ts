import { createUsuarioSchema } from "@/modules/auth/application/dto/create-usuario.dto"
import { describe, expect, it } from "vitest"

const SEDE_ID = "65a1b2c3d4e5f6a7b8c9d0e1"
const base = {
  email: "persona@sai.pe",
  password: "clave-segura",
  nombre: "Persona SAI",
}

describe("createUsuarioSchema", () => {
  it.each(["admin", "editor", "editorLegal"] as const)(
    "acepta el rol %s sin sede",
    (rol) => {
      const result = createUsuarioSchema.parse({ ...base, rol })
      expect(result.rol).toBe(rol)
      expect(result.sedeId).toBeNull()
    }
  )

  it("acepta editorLegal (antes la UI no lo permitía)", () => {
    expect(
      createUsuarioSchema.safeParse({ ...base, rol: "editorLegal" }).success
    ).toBe(true)
  })

  it("exige sedeId para el rol sede", () => {
    const result = createUsuarioSchema.safeParse({ ...base, rol: "sede" })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["sedeId"])
  })

  it("acepta el rol sede con un ObjectId válido", () => {
    const result = createUsuarioSchema.parse({
      ...base,
      rol: "sede",
      sedeId: SEDE_ID,
    })
    expect(result.sedeId).toBe(SEDE_ID)
  })

  it("rechaza un sedeId que no es ObjectId", () => {
    const result = createUsuarioSchema.safeParse({
      ...base,
      rol: "sede",
      sedeId: "zzzzzzzzzzzzzzzzzzzzzzzz",
    })
    expect(result.success).toBe(false)
  })

  it("descarta sedeId si el rol no es sede", () => {
    const result = createUsuarioSchema.parse({
      ...base,
      rol: "editor",
      sedeId: SEDE_ID,
    })
    expect(result.sedeId).toBeNull()
  })

  it("rechaza roles fuera de la matriz", () => {
    expect(
      createUsuarioSchema.safeParse({ ...base, rol: "superadmin" }).success
    ).toBe(false)
  })
})
