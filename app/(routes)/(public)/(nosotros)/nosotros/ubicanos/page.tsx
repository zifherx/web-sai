import { UbicanosView } from "@/app/(routes)/(public)/(nosotros)/nosotros/ubicanos/components/Ubicanos-View"
import { JsonLd } from "@/components/shared/Json-Ld"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { sedeServerService } from "@/services/server/sede.server"
import { buildAutoDealerListSchema } from "@/shared/infrastructure/seo/schema/build-autodealer-schema"

export const metadata = buildPageMetadata({
  title: "Red de Atención",
  description:
    "Encuentra nuestros concesionarios y talleres autorizados en Lima, Trujillo, Chimbote y Chiclayo. Ubica la sede de Automotores Inka más cercana a ti.",
  path: "/nosotros/ubicanos",
})

export default async function UbicanosPage() {
  const sedes = await sedeServerService.getActive().catch((err) => {
    console.error("[UbicanosPage] sedeService.getActive() falló:", err)
    return []
  })

  return (
    <>
      {sedes.length > 0 && <JsonLd data={buildAutoDealerListSchema(sedes)} />}
      <UbicanosView initialSedes={sedes} />
    </>
  )
}
