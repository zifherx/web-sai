import { MediaModule } from "@/app/(routes)/(cms)/cms/media/_components/Media-Module"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Biblioteca de medios | CMS",
}

export default async function MediaPage() {
  const { permissions } = await requireUsuarioSesion()
  if (!can(permissions, { media: ["read"] })) redirect("/cms/dashboard")

  return (
    <MediaModule
      permissions={{
        create: can(permissions, { media: ["create"] }),
        update: can(permissions, { media: ["update"] }),
        delete: can(permissions, { media: ["delete"] }),
      }}
    />
  )
}
