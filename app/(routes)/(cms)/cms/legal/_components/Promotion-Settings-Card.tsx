"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toastError } from "@/lib/toast-helpers"
import { UploadButton } from "@/lib/uploadthing"
import { type LegalPromotionDTO } from "@/modules/legal/application/dto/legal.dto"
import { type PromotionSettingsPayload } from "@/services/legal.service"
import { FileText, X } from "lucide-react"
import { useState } from "react"

export interface PROMOTION_SETTINGS_CARD_PROPS {
  promotion: LegalPromotionDTO
  canEdit: boolean
  busy: boolean
  onSave: (settings: PromotionSettingsPayload) => Promise<unknown>
}

const toSettings = (p: LegalPromotionDTO): PromotionSettingsPayload => ({
  validFrom: p.validFrom,
  validTo: p.validTo,
  isActive: p.isActive,
  attachment: p.attachment,
})

export function PromotionSettingsCard({
  promotion,
  canEdit,
  busy,
  onSave,
}: PROMOTION_SETTINGS_CARD_PROPS) {
  const [settings, setSettings] = useState(() => toSettings(promotion))
  const [dirty, setDirty] = useState(false)

  const [seen, setSeen] = useState(promotion)
  if (promotion !== seen) {
    setSeen(promotion)
    setSettings(toSettings(promotion))
    setDirty(false)
  }

  const update = (patch: Partial<PromotionSettingsPayload>) => {
    setSettings((s) => ({ ...s, ...patch }))
    setDirty(true)
  }

  const invalidRange =
    settings.validFrom !== null &&
    settings.validTo !== null &&
    settings.validFrom > settings.validTo

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Configuración de la campaña</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="promo-active">Activa</Label>
          <Switch
            id="promo-active"
            checked={settings.isActive}
            disabled={!canEdit}
            onCheckedChange={(isActive) => update({ isActive })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="promo-from">Desde</Label>
            <Input
              id="promo-from"
              type="date"
              value={settings.validFrom ?? ""}
              disabled={!canEdit}
              onChange={(e) => update({ validFrom: e.target.value || null })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="promo-to">Hasta</Label>
            <Input
              id="promo-to"
              type="date"
              value={settings.validTo ?? ""}
              disabled={!canEdit}
              onChange={(e) => update({ validTo: e.target.value || null })}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Sin fechas = sin límite. Al vencer, la campaña sale del listado de
          promociones, pero su página de bases sigue publicada.
        </p>
        {invalidRange && (
          <p className="text-sm text-destructive">
            La fecha de inicio no puede ser posterior a la de fin.
          </p>
        )}

        <div className="space-y-2">
          <Label>PDF de bases (opcional)</Label>
          {settings.attachment ? (
            <div className="flex items-center justify-between gap-2 rounded-md border p-2 text-sm">
              <a
                href={settings.attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-2 text-sky-700 underline"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="truncate">{settings.attachment.name}</span>
              </a>
              {canEdit && (
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Quitar PDF"
                  onClick={() => update({ attachment: null })}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ) : (
            canEdit && (
              <UploadButton
                endpoint="legalAttachment"
                onClientUploadComplete={(res) => {
                  const file = res?.[0]?.serverData
                  if (file)
                    update({
                      attachment: {
                        url: file.url,
                        name: file.name.slice(0, 120),
                      },
                    })
                }}
                onUploadError={(error) => {
                  toastError.generic(error.message)
                }}
              />
            )
          )}
        </div>

        {canEdit && (
          <Button
            className="w-full"
            variant="secondary"
            disabled={!dirty || invalidRange || busy}
            onClick={async () => {
              await onSave(settings)
              setDirty(false)
            }}
          >
            Guardar configuración
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
