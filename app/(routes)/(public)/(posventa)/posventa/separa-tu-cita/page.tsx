import { SeparaCitaView } from "@/app/(routes)/(public)/(posventa)/posventa/separa-tu-cita/components/Separa-Cita-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { type SEPARA_CITA_PAGE_PROPS } from "@/types"

export const metadata = buildPageMetadata({
  title: "Separa tu Cita de Servicio",
  description:
    "Agenda online tu mantenimiento o servicio técnico en el taller autorizado Automotores Inka más cercano. Rápido, fácil y sin colas.",
  path: "/posventa/separa-tu-cita",
})

export default async function SeparaTuCitaPage({
  searchParams,
}: SEPARA_CITA_PAGE_PROPS) {
  const params = await searchParams
  return <SeparaCitaView initialCiudad={params.ciudad ?? ""} />
}
