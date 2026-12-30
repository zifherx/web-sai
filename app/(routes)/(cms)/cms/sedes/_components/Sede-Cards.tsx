"use client"

import {
  SedeMarcas,
  SedeStatusBadge,
  SedeTipoBadges,
} from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Badges"
import { SedeImage } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Image"
import { SedeRowActions } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Row-Actions"
import { type SedeItemActions } from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { type SedeType } from "@/types"
import { Clock, MapPin } from "lucide-react"

export function SedeCards({
  sedes,
  ...actions
}: SedeItemActions & { sedes: SedeType[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sedes.map((sede) => (
        <Card key={sede.id} className="overflow-hidden py-0">
          <div className="relative">
            <SedeImage
              src={sede.imageUrl}
              alt={sede.name}
              sizes="(max-width: 768px) 100vw, 25vw"
              className="aspect-video w-full"
            />
            <div className="absolute top-2 left-2">
              <SedeStatusBadge isActive={sede.isActive} />
            </div>
          </div>

          <CardContent className="space-y-2 pt-4">
            <div>
              <p className="truncate font-medium">{sede.name}</p>
              <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {sede.ciudad} · {sede.address}
              </p>
              {sede.horarioVentas.scheduleRegular && (
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {sede.horarioVentas.scheduleRegular}
                </p>
              )}
            </div>
            <SedeTipoBadges isTaller={sede.isTaller} />
            <SedeMarcas marcas={sede.marcasDisponiblesVentas} max={6} />
          </CardContent>

          <CardFooter className="flex items-center justify-between border-t py-3">
            <span className="font-mono text-xs text-muted-foreground uppercase">
              {sede.codexHR}
            </span>
            <SedeRowActions sede={sede} {...actions} />
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
