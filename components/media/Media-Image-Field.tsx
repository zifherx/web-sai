"use client"

import {
  type MediaSelection,
  MediaPickerDialog,
} from "@/components/media/Media-Picker-Dialog"
import { MediaThumb } from "@/components/media/Media-Thumb"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ImageIcon, RefreshCw, X } from "lucide-react"
import { useState } from "react"

interface MediaImageFieldProps {
  value: string
  onChange: (url: string, selection?: MediaSelection) => void
  disabled?: boolean
  invalid?: boolean
  aspectClassName?: string
  pickerTitle?: string
  emptyHint?: string
}

export function MediaImageField({
  value,
  onChange,
  disabled,
  invalid,
  aspectClassName = "aspect-video",
  pickerTitle,
  emptyHint = "Sin imagen: se mostrará la imagen por defecto.",
}: MediaImageFieldProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {value ? (
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-lg border border-blue-custom-500 bg-white",
            aspectClassName
          )}
        >
          <MediaThumb
            url={value}
            alt="Imagen seleccionada"
            sizes="(max-width: 640px) 100vw, 480px"
            className="absolute inset-0"
          />
          {!disabled && (
            <div className="absolute top-2 right-2 flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setOpen(true)}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Cambiar
              </Button>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                className="h-8 w-8"
                aria-label="Quitar imagen"
                onClick={() => onChange("")}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={disabled}
          data-invalid={invalid || undefined}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-white py-8 text-sm transition hover:bg-muted/40",
            invalid ? "border-red-custom-500" : "border-blue-custom-500",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <ImageIcon className="h-6 w-6 text-blue-custom-500/60" />
          <span className="font-medium text-blue-custom-500">
            Elegir o subir imagen
          </span>
          <span className="text-xs text-muted-foreground">{emptyHint}</span>
        </button>
      )}

      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        title={pickerTitle}
        onSelect={(selection) => onChange(selection.url, selection)}
      />
    </>
  )
}
