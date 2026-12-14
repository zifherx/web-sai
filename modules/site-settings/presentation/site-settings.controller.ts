import { SetMaintenanceModeSchema } from "@/modules/site-settings/application/dto/site-settings.dto"
import { siteSettingsFactory } from "@/modules/site-settings/infrastructure/site-settings.factory"
import { SITE_SETTINGS_TAG } from "@/modules/site-settings/presentation/site-settings.cache"
import { ForbiddenError } from "@/shared/domain/auth-error"
import { toContentAuthor } from "@/shared/infrastructure/auth/content-author"
import { type SesionUsuario } from "@/shared/infrastructure/auth/resolve-sesion"
import { apiHandler } from "@/shared/presentation/http/api-handler"
import { ResponseFactory } from "@/shared/presentation/http/response-factory"
import { revalidatePath, revalidateTag } from "next/cache"
import { type NextRequest } from "next/server"

/**
 * Doble candado:
 * 1. RBAC → `siteSettings` (solo rol admin), igual que el resto del CMS.
 * 2. MAINTENANCE_OWNER_IDS (opcional) → userIds de Ziphonex separados por coma.
 *    Si está definido, aunque el cliente tenga usuarios con rol admin, no
 *    podrán tocar el modo mantenimiento. Si está vacío, aplica solo RBAC.
 */

function assertMaintenanceOwner(sesion: SesionUsuario): void {
  const owners = (process.env.MAINTENANCE_OWNER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)

  if (owners.length > 0 && !owners.includes(sesion.usuarioId)) {
    throw new ForbiddenError()
  }
}

/**
 * GET /api/site-settings/maintenance — estado actual. Solo CMS.
 * El sitio público NO consume este endpoint (lee vía site-settings queries).
 */
export function getMaintenanceHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { siteSettings: ["read"] } },
    async ({ sesion }) => {
      assertMaintenanceOwner(sesion)
      const data = await siteSettingsFactory().get.execute()
      return ResponseFactory.success(data, "Configuración obtenida")
    }
  )
}

/**
 * PATCH /api/site-settings/maintenance — activa/desactiva el modo
 * mantenimiento e invalida la caché del sitio público en el mismo request.
 */
export function setMaintenanceHandler(req: NextRequest) {
  return apiHandler(
    req,
    { access: { siteSettings: ["update"] } },
    async ({ sesion }) => {
      assertMaintenanceOwner(sesion)
      const body = SetMaintenanceModeSchema.parse(await req.json())
      const data = await siteSettingsFactory().setMaintenance.execute(
        body,
        toContentAuthor(sesion)
      )

      revalidateTag(SITE_SETTINGS_TAG, { expire: 0 })
      revalidatePath("/", "layout")

      return ResponseFactory.success(
        data,
        data.maintenanceMode
          ? "Modo mantenimiento activado"
          : "Modo mantenimiento desactivado"
      )
    }
  )
}
