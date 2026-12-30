import { LegalSection } from "@/components/legal/Legal-Section"
import { RichContent } from "@/components/legal/Rich-Content"
import {
  type PublicLegalPageDTO,
  type PublicLegalPromotionDetailDTO,
} from "@/modules/legal/application/dto/legal.dto"
import { type ILegalSubsection } from "@/types"
import { FileDown } from "lucide-react"
import Link from "next/link"
import { type ReactNode } from "react"

/** "2026-12-31" → "31/12/2026" (las fechas de vigencia ya vienen en hora de Lima). */
export function formatLimaDate(value: string | null): string | null {
  if (!value) return null
  const [y, m, d] = value.split("-")
  return y && m && d ? `${d}/${m}/${y}` : value
}

function ArticleShell({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <article className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-16">
      <h1 className="mb-10 text-center font-headOffice-bold text-2xl text-sky-custom-500 uppercase md:text-3xl">
        {title}
      </h1>
      {children}
    </article>
  )
}

function AttachmentLink({ url, name }: { url: string; name: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-fit items-center gap-2 rounded-md border border-sky-custom-500 px-3 py-2 font-headOffice-bold text-sm text-sky-custom-500 transition-colors hover:bg-sky-custom-500 hover:text-white"
    >
      <FileDown className="h-4 w-4" aria-hidden="true" />
      Descargar bases (PDF): {name}
    </a>
  )
}

/** Página legal publicada desde el CMS (accesibilidad, copyright, términos, promociones). */
export function LegalDocument({
  page,
  fallbackVehicleNotes,
}: {
  page: PublicLegalPageDTO
  /**
   * B6 (transición): mientras ninguna nota por vehículo esté publicada en la
   * BD, se muestran las de las constantes para no perder esa sección.
   */
  fallbackVehicleNotes?: ILegalSubsection
}) {
  return (
    <ArticleShell title={page.title}>
      <RichContent content={page.content} />

      {page.promotions.length > 0 && (
        <div className="mt-10 flex flex-col gap-10">
          {page.promotions.map((promo) => (
            <section key={promo.slug} className="flex flex-col gap-4">
              <h2 className="font-headOffice-bold text-lg text-sky-custom-500">
                {promo.title}
              </h2>
              <RichContent content={promo.content} />
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={`/legal/promociones/${promo.slug}`}
                  className="font-headOffice-bold text-sm text-sky-custom-500 underline underline-offset-2"
                >
                  Ver bases en su propia página
                </Link>
                {promo.attachment && <AttachmentLink {...promo.attachment} />}
              </div>
            </section>
          ))}
        </div>
      )}

      {page.vehicleNotes.length === 0 && fallbackVehicleNotes && (
        <section className="mt-10">
          <h2 className="mb-4 font-headOffice-bold text-lg text-sky-custom-500">
            {fallbackVehicleNotes.heading}
          </h2>
          <div className="flex flex-col gap-5">
            {fallbackVehicleNotes.sections.map((section) => (
              <LegalSection key={section.id} section={section} />
            ))}
          </div>
        </section>
      )}

      {page.vehicleNotes.length > 0 && (
        <section className="mt-10 flex flex-col gap-6">
          <h2 className="font-headOffice-bold text-lg text-sky-custom-500">
            Aspectos legales por vehículo
          </h2>
          {page.vehicleNotes.map((note) => (
            <div key={note.vehiculoSlug} className="flex flex-col gap-3">
              {note.title && (
                <h3 className="font-headOffice-bold text-base text-sky-custom-500 md:text-lg">
                  {note.title}
                </h3>
              )}
              <RichContent content={note.content} />
            </div>
          ))}
        </section>
      )}
    </ArticleShell>
  )
}

/** Página propia de una campaña: /legal/promociones/<slug>. */
export function LegalPromotionDocument({
  promotion,
}: {
  promotion: PublicLegalPromotionDetailDTO
}) {
  const from = formatLimaDate(promotion.validFrom)
  const to = formatLimaDate(promotion.validTo)

  return (
    <ArticleShell title={promotion.title}>
      {promotion.validity === "expired" && (
        <p
          role="status"
          className="mb-8 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-center font-headOffice-regular text-sm text-amber-900"
        >
          Promoción finalizada{to ? ` el ${to}` : ""}. Estas bases se mantienen
          publicadas como referencia.
        </p>
      )}
      {(from || to) && (
        <p className="mb-6 text-center font-headOffice-regular text-sm text-gray-custom-900">
          Vigencia: {from ? `del ${from}` : ""} {to ? `al ${to}` : ""}
        </p>
      )}
      <RichContent content={promotion.content} />
      {promotion.attachment && (
        <div className="mt-8">
          <AttachmentLink {...promotion.attachment} />
        </div>
      )}
    </ArticleShell>
  )
}
