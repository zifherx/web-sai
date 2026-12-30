import { LegalPromotionEditorView } from "@/app/(routes)/(cms)/cms/legal/_components/Legal-Promotion-Editor-View"
import { isObjectId } from "@/shared/application/validation/object-id.schema"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = { title: "Editar campaña" }

export default async function LegalPromotionEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!isObjectId(id)) notFound()

  const { permissions } = await requireUsuarioSesion()
  if (!can(permissions, { legalPromotion: ["read"] }))
    redirect("/cms/dashboard")

  return (
    <LegalPromotionEditorView
      id={id}
      permissions={{
        edit: can(permissions, { legalPromotion: ["update"] }),
        publish: can(permissions, { legalPromotion: ["publish"] }),
        restore: can(permissions, { legalPromotion: ["restore"] }),
        remove: can(permissions, { legalPromotion: ["delete"] }),
      }}
    />
  )
}
