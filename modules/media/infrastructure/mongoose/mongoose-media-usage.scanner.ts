import type {
  IMediaUsageScanner,
  MediaUsage,
} from "@/modules/media/domain/storage.port"
import { extractFileKey } from "@/modules/media/domain/value-objects/file-key"
import mongoose, { type Types } from "mongoose"

interface ImageDoc {
  _id: Types.ObjectId
  imageUrl?: string
  galeria?: { imageUrl?: string }[]
  colores?: { carColor?: string }[]
}

/**
 * Recorre las colecciones que guardan URLs de imágenes y devuelve qué archivo
 * usa cada registro. Lee las colecciones directamente (solo los campos de
 * imagen) para no acoplar el módulo de media a los esquemas de los demás.
 */
export class MongooseMediaUsageScanner implements IMediaUsageScanner {
  async scan(): Promise<MediaUsage[]> {
    const db = mongoose.connection.db
    if (!db) throw new Error("MongoDB no está conectado")

    const usages: MediaUsage[] = []
    const push = (
      url: string | undefined,
      entityType: MediaUsage["entityType"],
      entityId: string,
      fieldName: MediaUsage["fieldName"]
    ) => {
      const fileKey = extractFileKey(url)
      if (fileKey) usages.push({ fileKey, entityType, entityId, fieldName })
    }

    const simple: [string, MediaUsage["entityType"]][] = [
      ["sucursals", "sede"],
      ["covers", "portada"],
      ["marcas", "marca"],
    ]
    for (const [collection, entityType] of simple) {
      const docs = await db
        .collection<ImageDoc>(collection)
        .find({}, { projection: { imageUrl: 1 } })
        .toArray()
      for (const doc of docs) {
        push(doc.imageUrl, entityType, doc._id.toString(), "imageUrl")
      }
    }

    const vehiculos = await db
      .collection<ImageDoc>("modelos")
      .find(
        {},
        {
          projection: {
            imageUrl: 1,
            "galeria.imageUrl": 1,
            "colores.carColor": 1,
          },
        }
      )
      .toArray()
    for (const doc of vehiculos) {
      const id = doc._id.toString()
      push(doc.imageUrl, "vehiculo", id, "imageUrl")
      for (const g of doc.galeria ?? [])
        push(g.imageUrl, "vehiculo", id, "galeria[].imageUrl")
      for (const c of doc.colores ?? [])
        push(c.carColor, "vehiculo", id, "colores[].carColor")
    }

    return usages
  }
}
