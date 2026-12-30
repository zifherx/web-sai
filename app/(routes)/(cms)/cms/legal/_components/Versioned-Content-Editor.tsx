"use client"

import { RichTextEditor } from "@/app/(routes)/(cms)/cms/legal/_components/Rich-Text-Editor"
import { RichContent } from "@/components/legal/Rich-Content"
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  type ContentRevisionDTO,
  type ContentRevisionSummaryDTO,
} from "@/modules/legal/application/dto/legal.dto"
import { type SaveDraftPayload } from "@/services/legal.service"
import { type VersionedContentDTO } from "@/shared/application/content-versioning/versioned-content.dto"
import { type PublicationStatus } from "@/shared/domain/content-versioning/versioned-content"
import { type RichContentProfile } from "@/shared/domain/rich-text/rich-content"
import {
  ExternalLink,
  Eye,
  History,
  RotateCcw,
  Save,
  Send,
  Undo,
} from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"

export const STATUS_LABEL: Record<PublicationStatus, string> = {
  unpublished: "Sin publicar",
  published: "Publicado",
  "pending-changes": "Cambios sin publicar",
}

export const STATUS_VARIANT: Record<
  PublicationStatus,
  "default" | "secondary" | "outline"
> = {
  unpublished: "outline",
  published: "default",
  "pending-changes": "secondary",
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Lima",
  }).format(new Date(iso))
}

interface Draft {
  title: string
  content: unknown
  seoTitle: string
  seoDescription: string
}

function draftFrom(data: VersionedContentDTO): Draft {
  return {
    title: data.draft.title,
    content: data.draft.content,
    seoTitle: data.draft.seo?.title ?? "",
    seoDescription: data.draft.seo?.description ?? "",
  }
}

export interface VERSIONED_CONTENT_EDITOR_PROPS {
  heading: string
  profile: RichContentProfile
  data: VersionedContentDTO
  publicHref: string | null
  permissions: { edit: boolean; publish: boolean; restore: boolean }
  revisions: ContentRevisionSummaryDTO[] | undefined
  loadRevision: (revisionId: string) => Promise<ContentRevisionDTO>
  onSave: (payload: SaveDraftPayload) => Promise<VersionedContentDTO>
  onPublish: (note: string | null) => Promise<VersionedContentDTO>
  onDiscard: () => Promise<VersionedContentDTO>
  onRestore: (revisionId: string) => Promise<VersionedContentDTO>
  busy: boolean
  /** Contenido extra bajo el editor (p. ej. configuración de la campaña). */
  aside?: ReactNode
}

export function VersionedContentEditor({
  heading,
  profile,
  data,
  publicHref,
  permissions,
  revisions,
  loadRevision,
  onSave,
  onPublish,
  onDiscard,
  onRestore,
  busy,
  aside,
}: VERSIONED_CONTENT_EDITOR_PROPS) {
  const [draft, setDraft] = useState<Draft>(() => draftFrom(data))
  const [baseLock, setBaseLock] = useState(data.lockVersion)
  const [resetCount, setResetCount] = useState(0)
  const [seenLock, setSeenLock] = useState(data.lockVersion)
  const [dirty, setDirty] = useState(false)
  const [seoError, setSeoError] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [note, setNote] = useState("")
  const [discardOpen, setDiscardOpen] = useState(false)
  const [revision, setRevision] = useState<ContentRevisionDTO | null>(null)
  const [restoreId, setRestoreId] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const outdated = data.lockVersion !== baseLock

  const adopt = (dto: VersionedContentDTO, replaceContent: boolean) => {
    setBaseLock(dto.lockVersion)
    if (replaceContent) {
      setDraft(draftFrom(dto))
      setResetCount((n) => n + 1)
    }
    setDirty(false)
  }

  const reloadFromServer = () => adopt(data, true)

  /** Ejecuta una acción y adopta la versión que devuelve el servidor. Los errores ya los notifica el hook. */
  const run = async (
    action: () => Promise<VersionedContentDTO>,
    replaceContent: boolean
  ): Promise<boolean> => {
    setPending(true)
    try {
      adopt(await action(), replaceContent)
      return true
    } catch {
      return false
    } finally {
      setPending(false)
    }
  }

  // Si llega una versión nueva (otra pestaña u otra persona) y no hay cambios
  // locales, se adopta sin preguntar (ajuste de estado durante el render).
  if (data.lockVersion !== seenLock) {
    setSeenLock(data.lockVersion)
    if (outdated && !dirty && !pending) reloadFromServer()
  }

  // Aviso del navegador si se intenta salir con cambios sin guardar.
  useEffect(() => {
    if (!dirty) return
    const handler = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [dirty])

  const update = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    setDirty(true)
  }

  const seo = useMemo(() => {
    const title = draft.seoTitle.trim()
    const description = draft.seoDescription.trim()
    if (!title && !description) return { value: null, error: null }
    if (!title || !description)
      return {
        value: null,
        error: "Completa el título y la descripción SEO, o deja ambos vacíos.",
      }
    if (title.length > 70)
      return { value: null, error: "El título SEO admite hasta 70 caracteres." }
    if (description.length > 170)
      return {
        value: null,
        error: "La descripción SEO admite hasta 170 caracteres.",
      }
    return { value: { title, description }, error: null }
  }, [draft.seoTitle, draft.seoDescription])

  const save = async () => {
    if (seo.error) {
      setSeoError(seo.error)
      return
    }
    setSeoError(null)
    await run(
      () =>
        onSave({
          title: draft.title.trim(),
          content: draft.content,
          seo: seo.value,
          lockVersion: baseLock,
        }),
      false
    )
  }

  const canPublish =
    permissions.publish && !dirty && !outdated && data.status !== "published"
  const canDiscard =
    permissions.edit &&
    !outdated &&
    data.status === "pending-changes" &&
    data.published !== null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{heading}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant={STATUS_VARIANT[data.status]}>
              {STATUS_LABEL[data.status]}
            </Badge>
            {data.published && (
              <span>
                v{data.published.version} publicada el{" "}
                {formatDateTime(data.published.publishedAt)} por{" "}
                {data.published.publishedBy.name}
              </span>
            )}
            {dirty && <Badge variant="outline">Cambios sin guardar</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {publicHref && data.published && (
            <Button variant="outline" asChild>
              <a href={publicHref} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Ver en el sitio
              </a>
            </Button>
          )}
          <Button variant="outline" onClick={() => setPreviewOpen(true)}>
            <Eye className="mr-2 h-4 w-4" />
            Vista previa
          </Button>
          {permissions.edit && (
            <Button
              variant="outline"
              onClick={() => setDiscardOpen(true)}
              disabled={!canDiscard || busy}
            >
              <Undo className="mr-2 h-4 w-4" />
              Descartar cambios
            </Button>
          )}
          {permissions.edit && (
            <Button
              variant="secondary"
              onClick={save}
              disabled={
                !dirty || outdated || busy || pending || !draft.title.trim()
              }
            >
              <Save className="mr-2 h-4 w-4" />
              Guardar borrador
            </Button>
          )}
          {permissions.publish && (
            <Button
              onClick={() => setPublishOpen(true)}
              disabled={!canPublish || busy}
            >
              <Send className="mr-2 h-4 w-4" />
              Publicar
            </Button>
          )}
        </div>
      </div>

      {outdated && dirty && !pending && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <span>
            Otra persona guardó una versión más reciente. Copia lo que necesites
            y carga la última versión: tus cambios sin guardar se perderán.
          </span>
          <Button size="sm" variant="outline" onClick={reloadFromServer}>
            Cargar última versión
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="legal-title">Título</Label>
                <Input
                  id="legal-title"
                  value={draft.title}
                  maxLength={200}
                  disabled={!permissions.edit}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </div>
              <RichTextEditor
                profile={profile}
                value={draft.content}
                resetKey={String(resetCount)}
                disabled={!permissions.edit}
                onChange={(content) => update({ content })}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">SEO (opcional)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="seo-title">
                  Título para buscadores ({draft.seoTitle.length}/70)
                </Label>
                <Input
                  id="seo-title"
                  value={draft.seoTitle}
                  maxLength={70}
                  disabled={!permissions.edit}
                  onChange={(e) => update({ seoTitle: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo-description">
                  Descripción ({draft.seoDescription.length}/170)
                </Label>
                <Textarea
                  id="seo-description"
                  value={draft.seoDescription}
                  maxLength={170}
                  rows={3}
                  disabled={!permissions.edit}
                  onChange={(e) => update({ seoDescription: e.target.value })}
                />
              </div>
              {(seoError ?? seo.error) && dirty && (
                <p className="text-sm text-destructive">
                  {seoError ?? seo.error}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {aside}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4" />
                Historial de publicaciones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!revisions && (
                <p className="text-sm text-muted-foreground">Cargando…</p>
              )}
              {revisions?.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Aún no hay publicaciones.
                </p>
              )}
              {revisions?.map((r) => (
                <div
                  key={r.id}
                  className="space-y-1 rounded-md border p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">v{r.version}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(r.publishedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {r.publishedBy.name}
                  </p>
                  {r.note && <p className="text-xs italic">“{r.note}”</p>}
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={async () =>
                        setRevision(await loadRevision(r.id))
                      }
                    >
                      Ver
                    </Button>
                    {permissions.restore && (
                      <Button
                        size="xs"
                        variant="ghost"
                        disabled={busy || outdated}
                        onClick={() => setRestoreId(r.id)}
                      >
                        <RotateCcw className="mr-1 h-3 w-3" />
                        Restaurar
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Vista previa del borrador tal como se verá en el sitio */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Vista previa: {draft.title}</DialogTitle>
            <DialogDescription>
              Así se verá el borrador en el sitio.
            </DialogDescription>
          </DialogHeader>
          <RichContent content={draft.content} />
        </DialogContent>
      </Dialog>

      {/* Versión del historial */}
      <Dialog
        open={revision !== null}
        onOpenChange={(open) => !open && setRevision(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              v{revision?.version}: {revision?.title}
            </DialogTitle>
            <DialogDescription>
              Versión publicada del historial (solo lectura).
            </DialogDescription>
          </DialogHeader>
          {revision && <RichContent content={revision.content} />}
        </DialogContent>
      </Dialog>

      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Publicar v{(data.published?.version ?? 0) + 1}
            </DialogTitle>
            <DialogDescription>
              El contenido se verá en el sitio en unos segundos. Queda
              registrado en el historial.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="publish-note">Nota del cambio (opcional)</Label>
            <Textarea
              id="publish-note"
              maxLength={300}
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishOpen(false)}>
              Cancelar
            </Button>
            <Button
              disabled={busy}
              onClick={async () => {
                if (await run(() => onPublish(note.trim() || null), false)) {
                  setNote("")
                  setPublishOpen(false)
                }
              }}
            >
              Publicar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Descartar los cambios no publicados?
            </AlertDialogTitle>
            <AlertDialogDescription>
              El borrador vuelve a la versión publicada v
              {data.published?.version}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void run(onDiscard, true)}>
              Descartar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={restoreId !== null}
        onOpenChange={(open) => !open && setRestoreId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              ¿Restaurar esta versión como borrador?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Reemplaza el borrador actual. No se publica hasta que pulses
              «Publicar».
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (restoreId) void run(() => onRestore(restoreId), true)
                setRestoreId(null)
              }}
            >
              Restaurar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
