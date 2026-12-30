"use client"

import {
  type MediaActionsProps,
  MediaRowActions,
} from "@/app/(routes)/(cms)/cms/media/_components/Media-Actions"
import {
  formatBytes,
  MEDIA_ENTITY_LABEL,
} from "@/components/media/media-format"
import { MediaThumb } from "@/components/media/Media-Thumb"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { type MediaFileType } from "@/types"

function UsoBadge({ file }: { file: MediaFileType }) {
  const enUso = file.entityType !== "unassigned"
  return (
    <Badge variant={enUso ? "default" : "outline"}>
      {enUso
        ? `En uso · ${MEDIA_ENTITY_LABEL[file.entityType]}`
        : "Sin asignar"}
    </Badge>
  )
}

const fecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-PE", { dateStyle: "medium" })

export function MediaGrid({
  files,
  ...actions
}: MediaActionsProps & { files: MediaFileType[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {files.map((file) => (
        <Card key={file.id} className="gap-0 overflow-hidden py-0">
          <MediaThumb
            url={file.fileUrl}
            alt={file.fileName}
            fileType={file.fileType}
            sizes="(max-width: 640px) 50vw, 16vw"
            className="aspect-square w-full rounded-none"
          />
          <CardContent className="space-y-1.5 p-2.5">
            <div className="flex items-start justify-between gap-1">
              <p
                className="line-clamp-2 text-xs font-medium break-all"
                title={file.fileName}
              >
                {file.fileName}
              </p>
              <MediaRowActions file={file} {...actions} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {formatBytes(file.fileSize)} · {fecha(file.createdAt)}
            </p>
            <UsoBadge file={file} />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function MediaTable({
  files,
  ...actions
}: MediaActionsProps & { files: MediaFileType[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Vista</TableHead>
            <TableHead>Archivo</TableHead>
            <TableHead>Tamaño</TableHead>
            <TableHead>Uso</TableHead>
            <TableHead>Subido</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {files.map((file) => (
            <TableRow key={file.id}>
              <TableCell>
                <MediaThumb
                  url={file.fileUrl}
                  alt={file.fileName}
                  fileType={file.fileType}
                  sizes="48px"
                  className="h-12 w-12"
                />
              </TableCell>
              <TableCell className="max-w-80">
                <p className="truncate font-medium" title={file.fileName}>
                  {file.fileName}
                </p>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  {file.fileKey}
                </p>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatBytes(file.fileSize)}
              </TableCell>
              <TableCell>
                <UsoBadge file={file} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {fecha(file.createdAt)}
              </TableCell>
              <TableCell>
                <MediaRowActions file={file} {...actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
