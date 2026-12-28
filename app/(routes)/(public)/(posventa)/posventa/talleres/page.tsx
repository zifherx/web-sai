import { TalleresView } from "@/app/(routes)/(public)/(posventa)/posventa/talleres/components/Talleres-View"
import { JsonLd } from "@/components/shared/Json-Ld"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { sedeQueries } from "@/modules/sede/presentation/sede.queries"
import { buildAutoRepairListSchema } from "@/shared/infrastructure/seo/schema/build-autorepair-schema"

export const metadata = buildPageMetadata({
  title: "Talleres Autorizados",
  description:
    "Talleres autorizados Automotores Inka en Lima, Trujillo, Chimbote y Chiclayo. Filtra por ciudad, revisa horarios y contáctanos.",
  path: "/posventa/talleres",
})

export default async function TalleresPage() {
  const sedes = await sedeQueries.getTalleres().catch((err) => {
    console.error("[TalleresPage] sedeQueries.getTalleres() falló:", err)
    return []
  })

  return (
    <>
      {sedes.length > 0 && <JsonLd data={buildAutoRepairListSchema(sedes)} />}
      <TalleresView initialSedes={sedes} />
    </>
  )
}
