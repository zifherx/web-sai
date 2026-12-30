"use client"

import { Button } from "@/components/ui/button"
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
import { Switch } from "@/components/ui/switch"
import { type CreatePromotionPayload } from "@/services/legal.service"
import { useState } from "react"

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}

export interface CREATE_PROMOTION_DIALOG_PROPS {
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  onCreate: (payload: CreatePromotionPayload) => Promise<unknown>
}

const EMPTY: CreatePromotionPayload = {
  slug: "",
  title: "",
  validFrom: null,
  validTo: null,
  isActive: true,
  attachment: null,
}

export function CreatePromotionDialog({
  open,
  onOpenChange,
  busy,
  onCreate,
}: CREATE_PROMOTION_DIALOG_PROPS) {
  const [form, setForm] = useState(EMPTY)
  const [slugTouched, setSlugTouched] = useState(false)

  const slugValid = SLUG_PATTERN.test(form.slug)
  const rangeValid =
    !form.validFrom || !form.validTo || form.validFrom <= form.validTo
  const valid = form.title.trim().length > 0 && slugValid && rangeValid

  const close = (next: boolean) => {
    if (!next) {
      setForm(EMPTY)
      setSlugTouched(false)
    }
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nueva campaña</DialogTitle>
          <DialogDescription>
            Se crea como borrador; luego escribes las bases y la publicas.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-promo-title">Título</Label>
            <Input
              id="new-promo-title"
              value={form.title}
              maxLength={200}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  title: e.target.value,
                  slug: slugTouched ? f.slug : slugify(e.target.value),
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-promo-slug">URL: /legal/promociones/…</Label>
            <Input
              id="new-promo-slug"
              value={form.slug}
              maxLength={80}
              onChange={(e) => {
                setSlugTouched(true)
                setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() }))
              }}
            />
            {form.slug && !slugValid && (
              <p className="text-sm text-destructive">
                Solo minúsculas, números y guiones (sin espacios ni tildes).
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="new-promo-from">Desde</Label>
              <Input
                id="new-promo-from"
                type="date"
                value={form.validFrom ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, validFrom: e.target.value || null }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-promo-to">Hasta</Label>
              <Input
                id="new-promo-to"
                type="date"
                value={form.validTo ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, validTo: e.target.value || null }))
                }
              />
            </div>
          </div>
          {!rangeValid && (
            <p className="text-sm text-destructive">
              La fecha de inicio no puede ser posterior a la de fin.
            </p>
          )}
          <div className="flex items-center justify-between">
            <Label htmlFor="new-promo-active">Activa</Label>
            <Switch
              id="new-promo-active"
              checked={form.isActive}
              onCheckedChange={(isActive) =>
                setForm((f) => ({ ...f, isActive }))
              }
            />
          </div>
          <p className="text-xs text-muted-foreground">
            La campaña se crea como borrador: escribe las bases y publícala
            desde su editor.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button
            disabled={!valid || busy}
            onClick={async () => {
              await onCreate({ ...form, title: form.title.trim() })
              close(false)
            }}
          >
            Crear
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
