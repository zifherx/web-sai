import { BenficiosRepsolView } from "@/app/(routes)/(public)/(comercial)/comercial/beneficios-repsol/components/Beneficios-Repsol-View"
import { buildPageMetadata } from "@/lib/seo/build-page-metadata"

export const metadata = buildPageMetadata({
  title: "Beneficios Repsol",
  description:
    "Ahorra en cada viaje con Repsol Más: descuentos exclusivos en Premier, Regular, Diesel y GLP para clientes Automotores Inka en Lima, Trujillo, Chimbote y Chiclayo.",
  path: "/comercial/beneficios-repsol",
})

export default function BeneficiosRepsolPage() {
  return <BenficiosRepsolView />
}
