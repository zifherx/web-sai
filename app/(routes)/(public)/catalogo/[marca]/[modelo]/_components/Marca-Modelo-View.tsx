"use client"

import { VehiculoCTA } from "@/app/(routes)/(public)/catalogo/[marca]/[modelo]/_components/Vehiculo-CTA"
import { VehiculoFeatures } from "@/app/(routes)/(public)/catalogo/[marca]/[modelo]/_components/Vehiculo-Features"
import { VehiculoGaleria } from "@/app/(routes)/(public)/catalogo/[marca]/[modelo]/_components/Vehiculo-Galeria"
import { VehiculoHero } from "@/app/(routes)/(public)/catalogo/[marca]/[modelo]/_components/Vehiculo-Hero"
import { MarcaModeloSkeleton } from "@/components/shared/Marca-Modelo-Skeleton"
import { useMarcaBySlug, useVehiculoBySlug } from "@/hooks"
import { type IColor, type MARCA_MODELO_VIEW_PROPS } from "@/types"
import { notFound } from "next/navigation"
import { useState } from "react"

export function MarcaModeloView({
  marcaSlug,
  modeloSlug,
  initialVehiculo,
  initialMarca,
}: MARCA_MODELO_VIEW_PROPS) {
  const {
    data: vehiculo,
    isLoading,
    isError,
  } = useVehiculoBySlug(modeloSlug, {
    initialData: initialVehiculo,
  })
  const { data: marca } = useMarcaBySlug(marcaSlug, {
    initialData: initialMarca,
  })

  const [colorActivo, setColorActivo] = useState<IColor | null>(null)
  const imagenActiva = colorActivo?.carColor ?? vehiculo?.imageUrl ?? ""

  if (isLoading) return <MarcaModeloSkeleton />
  if (isError || !vehiculo) return notFound()

  const coloresActivos = vehiculo.colores.filter((c) => c.isActive)
  const colorInicial = colorActivo ?? coloresActivos[0] ?? null

  return (
    <main>
      <VehiculoHero
        vehiculo={vehiculo}
        marca={marca}
        marcaSlug={marcaSlug}
        imagenActiva={imagenActiva}
        colorActivo={colorInicial}
        colores={coloresActivos}
        onColorChange={setColorActivo}
      />
      <VehiculoFeatures features={vehiculo.features} />
      <VehiculoGaleria
        galeria={vehiculo.galeria}
        fichaTecnica={vehiculo.fichaTecnica}
        nombre={vehiculo.name}
      />
      <VehiculoCTA
        marca={marca}
        marcaSlug={marcaSlug}
        vehiculo={vehiculo}
        imagenActiva={imagenActiva}
      />
    </main>
  )
}
