import { SedeModule } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Module"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Sedes | CMS",
}

export default async function SedesPage() {
  const { permissions } = await requireUsuarioSesion()
  if (!can(permissions, { sede: ["read"] })) redirect("/cms/dashboard")

  return (
    <SedeModule
      permissions={{
        // Elegir imagen usa la biblioteca de medios: requiere media:read.
        create: can(permissions, { sede: ["create"], media: ["read"] }),
        update: can(permissions, { sede: ["update"], media: ["read"] }),
        delete: can(permissions, { sede: ["delete"] }),
      }}
    />
  )
}
