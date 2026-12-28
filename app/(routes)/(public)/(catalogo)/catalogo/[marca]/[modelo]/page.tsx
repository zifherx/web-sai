import { MarcaModeloView } from "@/app/(routes)/(public)/(catalogo)/catalogo/[marca]/[modelo]/components/Marca-Modelo-View"
import { JsonLd } from "@/components/shared/Json-Ld"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"
import { marcaQueries } from "@/modules/marca/presentation/marca.queries"
import { vehiculoQueries } from "@/modules/vehiculo/presentation/vehiculo.queries"
import { buildVehicleSchema } from "@/shared/infrastructure/seo/schema/build-schema"
import { type MARCA_MODELO_PAGE_PROPS } from "@/types"
import { isAxiosError } from "axios"
import { type Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"

const getModeloData = cache(async (marcaSlug: string, modeloSlug: string) => {
  try {
    const [vehiculo, marca] = await Promise.all([
      vehiculoQueries.getBySlug(modeloSlug),
      marcaQueries.getBySlug(marcaSlug),
    ])

    return { vehiculo, marca }
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 404) notFound()
    throw err
  }
})

export async function generateMetadata({
  params,
}: MARCA_MODELO_PAGE_PROPS): Promise<Metadata> {
  const { marca: marcaSlug, modelo: modeloSlug } = await params
  const { vehiculo, marca } = await getModeloData(marcaSlug, modeloSlug)

  const precio = vehiculo.precioBase.toLocaleString("en-us")

  return buildPageMetadata({
    title: `${marca.name} ${vehiculo.name}: Precio y Ficha Técnica`,
    description: `Conoce el ${marca.name} ${vehiculo.name} desde US$ ${precio}`,
    path: `/catalogo/${marcaSlug}/${modeloSlug}`,
    image: { url: vehiculo.imageUrl, alt: `${marca.name} ${vehiculo.name}` },
  })
}

export default async function MarcaModeloPage({
  params,
}: MARCA_MODELO_PAGE_PROPS) {
  const { marca: marcaSlug, modelo: modeloSlug } = await params
  const { vehiculo, marca } = await getModeloData(marcaSlug, modeloSlug)

  return (
    <>
      <JsonLd data={buildVehicleSchema(vehiculo, marca.name, marcaSlug)} />
      <MarcaModeloView
        marcaSlug={marcaSlug}
        modeloSlug={modeloSlug}
        initialVehiculo={vehiculo}
        initialMarca={marca}
      />
    </>
  )
}
