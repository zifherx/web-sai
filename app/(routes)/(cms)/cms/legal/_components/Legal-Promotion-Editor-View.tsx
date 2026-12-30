"use client"

import { PromotionSettingsCard } from "@/app/(routes)/(cms)/cms/legal/_components/Promotion-Settings-Card"
import { VersionedContentEditor } from "@/app/(routes)/(cms)/cms/legal/_components/Versioned-Content-Editor"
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
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLegalAction } from "@/hooks/mutations/use-legal.mutations"
import {
  useLegalPromotion,
  useLegalPromotionRevisions,
} from "@/hooks/queries/use-legal"
import { legalKeys } from "@/hooks/query-keys"
import { legalPromotionPath } from "@/modules/legal/application/legal-public-paths"
import {
  legalService,
  type PromotionSettingsPayload,
  type SaveDraftPayload,
} from "@/services/legal.service"
import { ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export interface LEGAL_PROMOTION_EDITOR_VIEW_PROPS {
  id: string
  permissions: {
    edit: boolean
    publish: boolean
    restore: boolean
    remove: boolean
  }
}

export function LegalPromotionEditorView({
  id,
  permissions,
}: LEGAL_PROMOTION_EDITOR_VIEW_PROPS) {
  const router = useRouter()
  const promotion = useLegalPromotion(id)
  const revisions = useLegalPromotionRevisions(id)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const keys = () => [legalKeys.promotion(id), legalKeys.promotionRevisions(id)]

  const save = useLegalAction(
    (body: SaveDraftPayload) => legalService.savePromotionDraft(id, body),
    {
      success: "Borrador guardado",
      invalidate: keys,
      fallbackError: "No se pudo guardar el borrador",
    }
  )
  const publish = useLegalAction(
    ({ lock, note }: { lock: number; note: string | null }) =>
      legalService.publishPromotion(id, lock, note),
    {
      success: "Campaña publicada",
      invalidate: keys,
      fallbackError: "No se pudo publicar",
    }
  )
  const discard = useLegalAction(
    (lock: number) => legalService.discardPromotionDraft(id, lock),
    {
      success: "Cambios descartados",
      invalidate: keys,
      fallbackError: "No se pudieron descartar los cambios",
    }
  )
  const restore = useLegalAction(
    ({ revisionId, lock }: { revisionId: string; lock: number }) =>
      legalService.restorePromotionRevision(id, revisionId, lock),
    {
      success: "Versión restaurada como borrador",
      invalidate: keys,
      fallbackError: "No se pudo restaurar",
    }
  )
  const settings = useLegalAction(
    (body: PromotionSettingsPayload) =>
      legalService.updatePromotionSettings(id, body),
    {
      success: "Configuración guardada",
      invalidate: keys,
      fallbackError: "No se pudo guardar la configuración",
    }
  )
  const remove = useLegalAction(() => legalService.deletePromotion(id), {
    success: "Campaña eliminada",
    invalidate: () => [],
    fallbackError: "No se pudo eliminar la campaña",
  })

  const data = promotion.data
  const busy =
    save.isPending ||
    publish.isPending ||
    discard.isPending ||
    restore.isPending ||
    settings.isPending

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/cms/legal">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Contenido legal
          </Link>
        </Button>
        {permissions.remove && data && (
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Eliminar campaña
          </Button>
        )}
      </div>

      {promotion.isLoading && <Skeleton className="h-120 w-full" />}
      {promotion.isError && (
        <p className="text-sm text-destructive">
          No se pudo cargar la campaña.
        </p>
      )}
      {data && (
        <VersionedContentEditor
          heading={`Campaña: ${data.draft.title}`}
          profile="rich-with-tables"
          data={data}
          publicHref={legalPromotionPath(data.slug)}
          permissions={permissions}
          revisions={revisions.data}
          loadRevision={(revisionId) =>
            legalService.getPromotionRevision(id, revisionId)
          }
          busy={busy}
          onSave={(body) => save.mutateAsync(body)}
          onPublish={(note) =>
            publish.mutateAsync({ lock: data.lockVersion, note })
          }
          onDiscard={() => discard.mutateAsync(data.lockVersion)}
          onRestore={(revisionId) =>
            restore.mutateAsync({ revisionId, lock: data.lockVersion })
          }
          aside={
            <PromotionSettingsCard
              promotion={data}
              canEdit={permissions.edit}
              busy={busy}
              onSave={(body) => settings.mutateAsync(body)}
            />
          }
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar esta campaña?</AlertDialogTitle>
            <AlertDialogDescription>
              Deja de verse en el sitio, incluida su página de bases. Si deben
              seguir consultables, apágala o déjala vencer en lugar de
              eliminarla.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                await remove.mutateAsync(undefined)
                router.push("/cms/legal")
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
