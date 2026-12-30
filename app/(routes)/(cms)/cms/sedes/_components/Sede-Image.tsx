import { SEDE_IMAGE_FALLBACK } from "@/constants/ubicanos.constants"
import { cn } from "@/lib/utils"
import Image from "next/image"

/** Imagen de la sede o la imagen por defecto si no tiene. */
export function SedeImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string
  alt: string
  sizes: string
  className?: string
}) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <Image
        src={src || SEDE_IMAGE_FALLBACK}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
      {!src && (
        <span className="absolute right-1 bottom-1 rounded bg-background/80 px-1 text-[10px] text-muted-foreground">
          Por defecto
        </span>
      )}
    </div>
  )
}
