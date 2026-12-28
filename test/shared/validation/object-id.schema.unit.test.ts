import {
  CitaFiltersSchema,
  CreateCitaSchema,
} from "@/modules/cita/application/dto/cita.dto"
import { MarcaIdSchema } from "@/modules/marca/application/dto/marca.dto"
import {
  AssignSchema,
  DeleteManySchema,
} from "@/modules/media/application/dto/media.dto"
import { SedeIdSchema } from "@/modules/sede/application/dto/sede.dto"
import { SystemEmailIdSchema } from "@/modules/system-email/application/dto/system-email.dto"
import { VehiculoFiltersSchema } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import {
  IdParamSchema,
  isObjectId,
  ObjectIdSchema,
  optionalObjectId,
} from "@/shared/application/validation/object-id.schema"
import { describe, expect, it } from "vitest"

const VALID = "65f1a2b3c4d5e6f7a8b9c0d1"

describe("ObjectIdSchema", () => {
  it("acepta 24 caracteres hexadecimales (mayúsculas incluidas)", () => {
    expect(ObjectIdSchema.parse(VALID)).toBe(VALID)
    expect(ObjectIdSchema.parse(VALID.toUpperCase())).toBe(VALID.toUpperCase())
  })

  it("rechaza 24 caracteres que no son hexadecimales (antes pasaban con length(24))", () => {
    expect(ObjectIdSchema.safeParse("zzzzzzzzzzzzzzzzzzzzzzzz").success).toBe(
      false
    )
  })

  it("rechaza longitudes distintas de 24", () => {
    expect(ObjectIdSchema.safeParse(VALID.slice(1)).success).toBe(false)
    expect(ObjectIdSchema.safeParse(`${VALID}0`).success).toBe(false)
  })

  it("isObjectId no lanza con valores que no son texto", () => {
    expect(isObjectId(VALID)).toBe(true)
    expect(isObjectId(123)).toBe(false)
    expect(isObjectId(undefined)).toBe(false)
  })
})

describe("IdParamSchema y los IdSchema de los módulos", () => {
  it.each([
    ["IdParamSchema", IdParamSchema],
    ["MarcaIdSchema", MarcaIdSchema],
    ["SedeIdSchema", SedeIdSchema],
    ["SystemEmailIdSchema", SystemEmailIdSchema],
  ])("%s valida el param [id]", (_name, schema) => {
    expect(schema.safeParse({ id: VALID }).success).toBe(true)
    expect(schema.safeParse({ id: "abc" }).success).toBe(false)
    expect(schema.safeParse({ id: "g".repeat(24) }).success).toBe(false)
  })
})

describe("optionalObjectId (filtros de query)", () => {
  const schema = optionalObjectId()

  it("vacío o ausente equivale a sin filtro", () => {
    expect(schema.parse(undefined)).toBeUndefined()
    expect(schema.parse("")).toBeUndefined()
    expect(schema.parse("   ")).toBeUndefined()
  })

  it("rechaza texto arbitrario en lugar de dejarlo llegar a Mongoose", () => {
    expect(schema.safeParse("todos").success).toBe(false)
    expect(CitaFiltersSchema.safeParse({ sedeId: "x" }).success).toBe(false)
    expect(VehiculoFiltersSchema.safeParse({ marcaId: "x" }).success).toBe(
      false
    )
  })

  it("acepta un ObjectId válido", () => {
    expect(VehiculoFiltersSchema.parse({ marcaId: VALID }).marcaId).toBe(VALID)
  })
})

describe("DTOs con ids obligatorios", () => {
  it("el alta de cita exige marcaId y sedeId válidos", () => {
    const result = CreateCitaSchema.safeParse({ marcaId: "x", sedeId: "y" })
    expect(result.success).toBe(false)
    const fields = result.error?.issues.map((i) => i.path[0])
    expect(fields).toContain("marcaId")
    expect(fields).toContain("sedeId")
  })
})

describe("media", () => {
  it("assign exige ObjectId en mediaFileId y entityId", () => {
    expect(
      AssignSchema.safeParse({
        mediaFileId: VALID,
        entityType: "marca",
        entityId: VALID,
      }).success
    ).toBe(true)
    expect(
      AssignSchema.safeParse({
        mediaFileId: VALID,
        entityType: "marca",
        entityId: "x",
      }).success
    ).toBe(false)
    expect(
      AssignSchema.safeParse({
        mediaFileId: "x",
        entityType: "marca",
        entityId: VALID,
      }).success
    ).toBe(false)
  })

  it('assign permite entityId vacío cuando la entidad es "unassigned"', () => {
    expect(
      AssignSchema.safeParse({
        mediaFileId: VALID,
        entityType: "unassigned",
        entityId: "",
      }).success
    ).toBe(true)
  })

  it("deleteMany rechaza ids mal formados", () => {
    expect(
      DeleteManySchema.safeParse({ mediaFileIds: [VALID, "x"] }).success
    ).toBe(false)
  })
})
