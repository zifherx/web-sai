import { LegalPageEditorView } from "@/app/(routes)/(cms)/cms/legal/_components/Legal-Page-Editor-View"
import {
  LEGAL_SLUGS,
  type LegalSlug,
} from "@/modules/legal/domain/legal-page.entity"
import { can } from "@/shared/domain/authorization/permission-statement"
import { requireUsuarioSesion } from "@/shared/infrastructure/auth/get-usuario-sesion"
import { type Metadata } from "next"
import { notFound, redirect } from "next/navigation"

export const metadata: Metadata = { title: "Editar página legal" }

const isLegalSlug = (value: string): value is LegalSlug =>
  (LEGAL_SLUGS as readonly string[]).includes(value)

export default async function LegalPageEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!isLegalSlug(slug)) notFound()

  const { permissions } = await requireUsuarioSesion()
  if (!can(permissions, { legalPage: ["read"] })) redirect("/cms/dashboard")

  return (
    <LegalPageEditorView
      slug={slug}
      permissions={{
        edit: can(permissions, { legalPage: ["update"] }),
        publish: can(permissions, { legalPage: ["publish"] }),
        restore: can(permissions, { legalPage: ["restore"] }),
      }}
    />
  )
}
