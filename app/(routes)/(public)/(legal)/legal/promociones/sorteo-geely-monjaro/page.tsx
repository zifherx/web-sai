import { PreventaMonjaroView } from "@/app/(routes)/(public)/(legal)/legal/promociones/sorteo-geely-monjaro/components/Preventa-Monjaro-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Preventa Geely Monjaro EM-i 2027: Bases Legales",
  description:
    "Términos, condiciones y vigencia de la campaña Preventa Geely Monjaro EM-i 2027 en Automotores Inka.",
  path: "/legal/promociones/sorteo-geely-monjaro",
})

export default function SorteoPage() {
  return <PreventaMonjaroView />
}
