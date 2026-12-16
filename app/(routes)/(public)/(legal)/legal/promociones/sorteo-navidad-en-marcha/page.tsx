import { SorteoNavidadMarchaPosventa } from "@/app/(routes)/(public)/(legal)/legal/promociones/sorteo-navidad-en-marcha/components/Sorteo-Navidad-Marcha-Posventa"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Sorteo Navidad en Marcha: Bases Legales",
  description:
    "Términos, condiciones, premios y vigencia del sorteo «Navidad en Marcha» de Posventa de Automotores Inka (del 01 al 31 de diciembre de 2026).",
  path: "/legal/promociones/sorteo-navidad-en-marcha",
})

export default function SorteoNavidadPosventa2026Page() {
  return <SorteoNavidadMarchaPosventa />
}
