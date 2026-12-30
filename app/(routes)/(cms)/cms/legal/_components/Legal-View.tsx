"use client"

import { CreatePromotionDialog } from "@/app/(routes)/(cms)/cms/legal/_components/Create-Promotion-Dialog"
import {
  STATUS_LABEL,
  STATUS_VARIANT,
  formatDateTime,
} from "@/app/(routes)/(cms)/cms/legal/_components/Versioned-Content-Editor"
import { formatLimaDate } from "@/components/legal/Legal-Document"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLegalAction } from "@/hooks/mutations/use-legal.mutations"
import { useLegalPages, useLegalPromotions } from "@/hooks/queries/use-legal"
import { type LegalPromotionSummaryDTO } from "@/modules/legal/application/dto/legal.dto"
import { type PromotionValidityStatus } from "@/modules/legal/domain/legal-promotion.entity"
import { legalService } from "@/services/legal.service"
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

const VALIDITY_LABEL: Record<PromotionValidityStatus, string> = {
  unpublished: "Sin publicar",
  inactive: "Apagada",
  scheduled: "Programada",
  active: "Vigente",
  expired: "Vencida",
}

const VALIDITY_VARIANT: Record<
  PromotionValidityStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  unpublished: "outline",
  inactive: "outline",
  scheduled: "secondary",
  active: "default",
  expired: "destructive",
}

export interface LEGAL_VIEW_PROPS {
  permissions: {
    readPages: boolean
    readPromotions: boolean
    createPromotion: boolean
    reorderPromotions: boolean
    deletePromotion: boolean
  }
}

function RowsSkeleton({ cols }: { cols: number }) {
  return Array.from({ length: 3 }).map((_, i) => (
    <TableRow key={i}>
      <TableCell colSpan={cols}>
        <Skeleton className="h-6 w-full" />
      </TableCell>
    </TableRow>
  ))
}

export function LegalView({ permissions }: LEGAL_VIEW_PROPS) {
  const router = useRouter()
  const pages = useLegalPages()
  const promotions = useLegalPromotions()
  const [createOpen, setCreateOpen] = useState(false)
  const [toDelete, setToDelete] = useState<LegalPromotionSummaryDTO | null>(
    null
  )

  const create = useLegalAction(legalService.createPromotion, {
    success: "Campaña creada",
    invalidate: () => [],
    fallbackError: "No se pudo crear la campaña",
  })
  const reorder = useLegalAction(legalService.reorderPromotions, {
    success: null,
    invalidate: () => [],
    fallbackError: "No se pudo cambiar el orden",
  })
  const remove = useLegalAction(legalService.deletePromotion, {
    success: "Campaña eliminada",
    invalidate: () => [],
    fallbackError: "No se pudo eliminar la campaña",
  })

  const move = (index: number, delta: -1 | 1) => {
    const list = promotions.data
    if (!list) return
    const ids = list.map((p) => p.id)
    const target = index + delta
    if (target < 0 || target >= ids.length) return
    ;[ids[index], ids[target]] = [ids[target] as string, ids[index] as string]
    reorder.mutate(ids)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Contenido legal</h1>
          <p className="text-sm text-muted-foreground">
            Páginas legales del sitio y bases de las campañas, con borrador,
            publicación e historial.
          </p>
        </div>
        {permissions.createPromotion && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva campaña
          </Button>
        )}
      </div>

      <Tabs defaultValue={permissions.readPages ? "paginas" : "campanas"}>
        <TabsList>
          {permissions.readPages && (
            <TabsTrigger value="paginas">Páginas</TabsTrigger>
          )}
          {permissions.readPromotions && (
            <TabsTrigger value="campanas">Campañas</TabsTrigger>
          )}
        </TabsList>

        {permissions.readPages && (
          <TabsContent value="paginas">
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Página</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Publicada</TableHead>
                    <TableHead>Último cambio</TableHead>
                    <TableHead className="w-20" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.isLoading && <RowsSkeleton cols={5} />}
                  {pages.data?.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-sm text-muted-foreground"
                      >
                        Aún no hay páginas en la base. Ejecuta el seed legal
                        (ver guía de migración).
                      </TableCell>
                    </TableRow>
                  )}
                  {pages.data?.map((page) => (
                    <TableRow key={page.id}>
                      <TableCell className="font-medium">
                        {page.title}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[page.status]}>
                          {STATUS_LABEL[page.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {page.publishedVersion
                          ? `v${page.publishedVersion}`
                          : "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDateTime(page.draftUpdatedAt)} ·{" "}
                        {page.draftUpdatedBy.name}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="icon"
                          variant="ghost"
                          asChild
                          aria-label={`Editar ${page.title}`}
                        >
                          <Link href={`/cms/legal/paginas/${page.slug}`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        )}

        {permissions.readPromotions && (
          <TabsContent value="campanas">
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {permissions.reorderPromotions && (
                      <TableHead className="w-20">Orden</TableHead>
                    )}
                    <TableHead>Campaña</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Vigencia</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promotions.isLoading && <RowsSkeleton cols={5} />}
                  {promotions.data?.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-sm text-muted-foreground"
                      >
                        No hay campañas.
                      </TableCell>
                    </TableRow>
                  )}
                  {promotions.data?.map((promo, index, list) => (
                    <TableRow key={promo.id}>
                      {permissions.reorderPromotions && (
                        <TableCell>
                          <div className="flex">
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Subir"
                              disabled={index === 0 || reorder.isPending}
                              onClick={() => move(index, -1)}
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Bajar"
                              disabled={
                                index === list.length - 1 || reorder.isPending
                              }
                              onClick={() => move(index, 1)}
                            >
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="font-medium">{promo.title}</div>
                        <div className="text-xs text-muted-foreground">
                          /legal/promociones/{promo.slug}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant={VALIDITY_VARIANT[promo.validity]}>
                            {VALIDITY_LABEL[promo.validity]}
                          </Badge>
                          {promo.status === "pending-changes" && (
                            <Badge variant="secondary">
                              Cambios sin publicar
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatLimaDate(promo.validFrom) ?? "—"} →{" "}
                        {formatLimaDate(promo.validTo) ?? "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex">
                          <Button
                            size="icon"
                            variant="ghost"
                            asChild
                            aria-label={`Editar ${promo.title}`}
                          >
                            <Link href={`/cms/legal/promociones/${promo.id}`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          {permissions.deletePromotion && (
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Eliminar ${promo.title}`}
                              onClick={() => setToDelete(promo)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        )}
      </Tabs>

      <CreatePromotionDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        busy={create.isPending}
        onCreate={async (payload) => {
          const created = await create.mutateAsync(payload)
          router.push(`/cms/legal/promociones/${created.id}`)
        }}
      />

      <AlertDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar «{toDelete?.title}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Se elimina la campaña y deja de verse en el sitio. Si sus bases
              deben seguir consultables, apágala o déjala vencer en lugar de
              eliminarla.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (toDelete) remove.mutate(toDelete.id)
                setToDelete(null)
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
