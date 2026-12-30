import { RepsolBeneficios } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-Beneficios"
import { RepsolCTA } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-CTA"
import { RepsolHero } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-Hero"
import { RepsolInfo } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-Info"
import { RepsolVentajas } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-Ventajas"
import { RepsolVideo } from "@/app/(routes)/(public)/comercial/beneficios-repsol/_components/Repsol-Video"
import {
  REPSOL_CTA,
  REPSOL_HERO,
  REPSOL_INFO,
  REPSOL_VENTAJAS,
  REPSOL_VIDEO,
} from "@/constants"

export function BenficiosRepsolView() {
  return (
    <main>
      <RepsolHero hero={REPSOL_HERO} />
      <RepsolInfo info={REPSOL_INFO} />
      <RepsolBeneficios />
      <RepsolVentajas ventajas={REPSOL_VENTAJAS} />
      <RepsolCTA callToAction={REPSOL_CTA} />
      <RepsolVideo video={REPSOL_VIDEO} />
    </main>
  )
}
