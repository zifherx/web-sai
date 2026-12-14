import { CatalogoView } from "@/app/(routes)/(public)/(catalogo)/catalogo/components/Catalogo-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { type CATALOGO_PAGE_PROPS } from "@/types"

export const metadata = buildPageMetadata({
  title: "Catálogo de Vehículos",
  description:
    "Explora autos nuevos de más de 14 marcas. Filtra por marca, modelo y precio, y simula tu financiamiento online con Automotores Inka.",
  path: "/catalogo",
})

export default async function CatalogoPage({
  searchParams,
}: CATALOGO_PAGE_PROPS) {
  const params = await searchParams

  return (
    <CatalogoView
      initialMarca={params.marca ?? ""}
      initialModelo={params.modelo ?? ""}
      initialPrecioMin={params.precioMin ? Number(params.precioMin) : undefined}
      initialPrecioMax={params.precioMax ? Number(params.precioMax) : undefined}
    />
  )
}
