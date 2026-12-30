import { type Types } from "mongoose"

export type Populated<T> = T & { _id: Types.ObjectId }

export type RefValue<T> =
  | Populated<T>
  | Types.ObjectId
  | string
  | null
  | undefined

export function isPopulated<T extends object>(
  value: RefValue<T> | unknown
): value is Populated<T> {
  return (
    value != null &&
    typeof value === "object" &&
    "_id" in value &&
    // Un ObjectId también expone `_id` (getter que se devuelve a sí mismo).
    (value as { _bsontype?: string })._bsontype !== "ObjectId"
  )
}

export function refId(value: unknown): string {
  if (value == null) return ""
  if (isPopulated<object>(value)) return value._id.toString()
  return String(value)
}
