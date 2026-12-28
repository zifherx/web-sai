import { z } from "zod"

const OBJECT_ID = /^[a-f\d]{24}$/i

export const isObjectId = (value: unknown): value is string =>
  typeof value === "string" && OBJECT_ID.test(value)

export const objectId = (message = "Identificador inválido") =>
  z.string().trim().regex(OBJECT_ID, message)

export const ObjectIdSchema = objectId()

export const IdParamSchema = z.object({
  id: objectId("ID de MongoDB inválido"),
})

export const optionalObjectId = (message = "Identificador inválido") =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    objectId(message).optional()
  )
