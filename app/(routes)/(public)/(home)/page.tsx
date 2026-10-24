import { HomeView } from "@/app/(routes)/(public)/(home)/components/Home-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { portadaServerService } from "@/services/server/portada.server"

export const metadata = buildPageMetadata({
  title: "Automotores Inka | Concesionario Multimarca Perú",
  description:
    "Concesionario multimarca en Lima, Trujillo, Chimbote y Chiclayo. Autos nuevos Hyundai, Changan, Mazda, Subaru, Renault, JAC y más. Financiamiento y taller autorizado.",
  path: "/",
  absoluteTitle: true,
})

export default async function HomePage() {
  const portadas = await portadaServerService.getActive().catch((err) => {
    console.error("[HomePage] portadaServerService.getActive() falló:", err)
    return []
  })
  return <HomeView initialPortadas={portadas} />
}
