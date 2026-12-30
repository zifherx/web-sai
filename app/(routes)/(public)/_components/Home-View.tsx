import { BrandCarousel } from "@/app/(routes)/(public)/_components/Brand-Carousel"
import { CarruselCorporativo } from "@/app/(routes)/(public)/_components/Carrusel-Corporativo"
import { HeroSection } from "@/app/(routes)/(public)/_components/Hero-Section"
import { MasVendidos } from "@/app/(routes)/(public)/_components/Mas-Vendidos"
import { ServiceShowcase } from "@/app/(routes)/(public)/_components/Service-Showcase"
import { TalleresAutorizados } from "@/app/(routes)/(public)/_components/Talleres-Autorizados"
import { VehicleSearchBar } from "@/app/(routes)/(public)/_components/Vehicle-SearchBar"
import { VehicleShowcase } from "@/app/(routes)/(public)/_components/Vehicle-Showcase"
import { MIATA_MX5_SHOWCASE, SERVICE_SHOWCASE } from "@/constants"
import { type HOME_VIEW_PROPS } from "@/types"

export function HomeView({ initialPortadas }: HOME_VIEW_PROPS) {
  return (
    <div>
      <div className="relative pb-0 sm:pb-28">
        <HeroSection initialPortadas={initialPortadas} />
        <VehicleSearchBar />
      </div>
      <BrandCarousel />
      <MasVendidos />
      <ServiceShowcase service={SERVICE_SHOWCASE} />
      <TalleresAutorizados />
      <VehicleShowcase showcase={MIATA_MX5_SHOWCASE} />
      <CarruselCorporativo />
    </div>
  )
}
