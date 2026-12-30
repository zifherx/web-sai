"use client"

import { VersionedContentEditor } from "@/app/(routes)/(cms)/cms/legal/_components/Versioned-Content-Editor"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useLegalAction } from "@/hooks/mutations/use-legal.mutations"
import { useLegalPage, useLegalPageRevisions } from "@/hooks/queries/use-legal"
import { legalKeys } from "@/hooks/query-keys"
import { legalPagePath } from "@/modules/legal/application/legal-public-paths"
import { type LegalSlug } from "@/modules/legal/domain/legal-page.entity"
import { legalService, type SaveDraftPayload } from "@/services/legal.service"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export interface LEGAL_PAGE_EDITOR_VIEW_PROPS {
  slug: LegalSlug
  permissions: { edit: boolean; publish: boolean; restore: boolean }
}

export function LegalPageEditorView({
  slug,
  permissions,
}: LEGAL_PAGE_EDITOR_VIEW_PROPS) {
  const page = useLegalPage(slug)
  const revisions = useLegalPageRevisions(slug)
  const keys = () => [legalKeys.page(slug), legalKeys.pageRevisions(slug)]

  const save = useLegalAction(
    (body: SaveDraftPayload) => legalService.savePageDraft(slug, body),
    {
      success: "Borrador guardado",
      invalidate: keys,
      fallbackError: "No se pudo guardar el borrador",
    }
  )
  const publish = useLegalAction(
    ({ lock, note }: { lock: number; note: string | null }) =>
      legalService.publishPage(slug, lock, note),
    {
      success: "Página publicada",
      invalidate: keys,
      fallbackError: "No se pudo publicar",
    }
  )
  const discard = useLegalAction(
    (lock: number) => legalService.discardPageDraft(slug, lock),
    {
      success: "Cambios descartados",
      invalidate: keys,
      fallbackError: "No se pudieron descartar los cambios",
    }
  )
  const restore = useLegalAction(
    ({ id, lock }: { id: string; lock: number }) =>
      legalService.restorePageRevision(slug, id, lock),
    {
      success: "Versión restaurada como borrador",
      invalidate: keys,
      fallbackError: "No se pudo restaurar",
    }
  )

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" asChild>
        <Link href="/cms/legal">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Contenido legal
        </Link>
      </Button>

      {page.isLoading && <Skeleton className="h-120 w-full" />}
      {page.isError && (
        <p className="text-sm text-destructive">
          No se pudo cargar la página. Si aún no existe en la base, ejecuta el
          seed legal.
        </p>
      )}
      {page.data && (
        <VersionedContentEditor
          heading={`Página: ${page.data.draft.title}`}
          profile="rich"
          data={page.data}
          publicHref={legalPagePath(slug)}
          permissions={permissions}
          revisions={revisions.data}
          loadRevision={(id) => legalService.getPageRevision(slug, id)}
          busy={
            save.isPending ||
            publish.isPending ||
            discard.isPending ||
            restore.isPending
          }
          onSave={(body) => save.mutateAsync(body)}
          onPublish={(note) =>
            publish.mutateAsync({ lock: page.data.lockVersion, note })
          }
          onDiscard={() => discard.mutateAsync(page.data.lockVersion)}
          onRestore={(id) =>
            restore.mutateAsync({ id, lock: page.data.lockVersion })
          }
        />
      )}
    </div>
  )
}
