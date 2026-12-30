import { CodigosConducta } from "@/app/(routes)/(public)/nosotros/empresa/_components/Codigos-Conducta"
import { HeroBanner } from "@/app/(routes)/(public)/nosotros/empresa/_components/Hero-Banner"
import { PilaresInka } from "@/app/(routes)/(public)/nosotros/empresa/_components/Pilares-Inka"
import { QuienesSomos } from "@/app/(routes)/(public)/nosotros/empresa/_components/Quienes-Somos"
import { ValoresInka } from "@/app/(routes)/(public)/nosotros/empresa/_components/Valores-Inka"

export function EmpresaView() {
  return (
    <div>
      <HeroBanner />
      <QuienesSomos />
      <PilaresInka />
      <ValoresInka />
      <CodigosConducta />
    </div>
  )
}
