"use client"

import { CorporativoBeneficios } from "@/app/(routes)/(public)/comercial/soluciones-corporativas/_components/Corporativo-Beneficios"
import { CorporativoForm } from "@/app/(routes)/(public)/comercial/soluciones-corporativas/_components/Corporativo-Form"
import { CorporativoHero } from "@/app/(routes)/(public)/comercial/soluciones-corporativas/_components/Corporativo-Hero"
import { CorporativoIntro } from "@/app/(routes)/(public)/comercial/soluciones-corporativas/_components/Corporativo-Intro"
import {
  CORPORATIVO_FORM,
  CORPORATIVO_HERO,
  CORPORATIVO_INTRO,
} from "@/constants"

export function SolucionesCorporativasView() {
  return (
    <main>
      <CorporativoHero hero={CORPORATIVO_HERO} />
      <CorporativoIntro intro={CORPORATIVO_INTRO} />
      <CorporativoForm formulario={CORPORATIVO_FORM} />
      <CorporativoBeneficios />
    </main>
  )
}
