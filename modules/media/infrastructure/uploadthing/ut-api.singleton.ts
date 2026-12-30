import { UTApi } from "uploadthing/server"

let utApiInstance: UTApi | null = null

/** UploadThing v7 usa `UPLOADTHING_TOKEN` (antes se exigía `UPLOADTHING_SECRET`, que v7 no lee). */
export function getUTApi(): UTApi {
  if (!utApiInstance) {
    if (!process.env.UPLOADTHING_TOKEN) {
      throw new Error(`Variable de entorno requerida: UPLOADTHING_TOKEN`)
    }
    utApiInstance = new UTApi()
  }
  return utApiInstance
}

/**
 * App ID de UploadThing para armar las URLs públicas (`https://<appId>.ufs.sh/f/<key>`).
 * Se toma de `UPLOADTHING_APP_ID` o se decodifica del token (base64 de un JSON con `appId`).
 */
export function getUploadThingAppId(): string {
  if (process.env.UPLOADTHING_APP_ID) return process.env.UPLOADTHING_APP_ID
  const token = process.env.UPLOADTHING_TOKEN
  if (!token)
    throw new Error(`Variable de entorno requerida: UPLOADTHING_TOKEN`)
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString("utf8"))
    if (typeof decoded.appId === "string" && decoded.appId) return decoded.appId
  } catch {
    // se informa abajo
  }
  throw new Error(
    "No se pudo leer el appId de UPLOADTHING_TOKEN; define UPLOADTHING_APP_ID"
  )
}
