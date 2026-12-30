import { LegalView } from "@/app/(routes)/(cms)/cms/legal/_components/Legal-View"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "Contenido legal" }

export default async function LegalCmsPage() {
  const { permissions } = await requireUsuarioSesion()
  const canReadPages = can(permissions, { legalPage: ["read"] })
  const canReadPromotions = can(permissions, { legalPromotion: ["read"] })
  if (!canReadPages && !canReadPromotions) redirect("/cms/dashboard")

  return (
    <LegalView
      permissions={{
        readPages: canReadPages,
        readPromotions: canReadPromotions,
        createPromotion: can(permissions, { legalPromotion: ["create"] }),
        reorderPromotions: can(permissions, { legalPromotion: ["update"] }),
        deletePromotion: can(permissions, { legalPromotion: ["delete"] }),
      }}
    />
  )
}
