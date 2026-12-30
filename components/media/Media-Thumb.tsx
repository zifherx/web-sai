import { isImage } from "@/components/media/media-format"
import { cn } from "@/lib/utils"
import { FileText } from "lucide-react"
import Image from "next/image"

interface MediaThumbProps {
  url: string
  alt: string
  fileType?: string
  sizes?: string
  className?: string
}

export function MediaThumb({
  url,
  alt,
  fileType = "image/",
  sizes = "200px",
  className,
}: MediaThumbProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-muted",
        "bg-sizes-[16px_16px] bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%)] bg-position-[0_0,8px_8px]",
        className
      )}
    >
      {isImage(fileType) ? (
        <Image
          src={url}
          alt={alt}
          fill
          sizes={sizes}
          className="object-contain"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground">
          <FileText className="h-8 w-8" />
        </div>
      )}
    </div>
  )
}
