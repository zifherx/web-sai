"use client"

import {
  SedeMarcas,
  SedeStatusBadge,
  SedeTipoBadges,
} from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Badges"
import { SedeImage } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Image"
import { SedeRowActions } from "@/app/(routes)/(cms)/cms/sedes/_components/Sede-Row-Actions"
import { type SedeItemActions } from "@/app/(routes)/(cms)/cms/sedes/_components/sede.types"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { type SedeType } from "@/types"

export function SedeTable({
  sedes,
  ...actions
}: SedeItemActions & { sedes: SedeType[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">Imagen</TableHead>
            <TableHead>Sede</TableHead>
            <TableHead>Ciudad</TableHead>
            <TableHead>Código HR</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Marcas (ventas)</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {sedes.map((sede) => (
            <TableRow key={sede.id}>
              <TableCell>
                <SedeImage
                  src={sede.imageUrl}
                  alt={sede.name}
                  sizes="80px"
                  className="h-12 w-20 rounded-md"
                />
              </TableCell>
              <TableCell>
                <p className="font-medium">{sede.name}</p>
                <p
                  className="max-w-64 truncate text-xs text-muted-foreground"
                  title={sede.address}
                >
                  {sede.address}
                </p>
              </TableCell>
              <TableCell>{sede.ciudad}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground uppercase">
                {sede.codexHR}
              </TableCell>
              <TableCell>
                <SedeTipoBadges isTaller={sede.isTaller} />
              </TableCell>
              <TableCell>
                <SedeMarcas marcas={sede.marcasDisponiblesVentas} />
              </TableCell>
              <TableCell>
                <SedeStatusBadge isActive={sede.isActive} />
              </TableCell>
              <TableCell>
                <SedeRowActions sede={sede} {...actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
