"use client"

import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"
import { cn } from "@/lib/utils"
import { type RichContentProfile } from "@/shared/domain/rich-text/rich-content"
import { richTextExtensions } from "@/shared/infrastructure/rich-text/extensions/rich-text-profiles"
import { EditorContent, useEditor, type Editor } from "@tiptap/react"
import {
  Bold,
  Heading2,
  Heading3,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from "lucide-react"
import { useEffect, useMemo, type ReactNode } from "react"

export interface RICH_TEXT_EDITOR_PROPS {
  /** Mismo perfil que valida el backend (`rich` en páginas, `rich-with-tables` en campañas). */
  profile: RichContentProfile
  value: unknown
  onChange: (json: unknown) => void
  /** Cambia cuando hay que reemplazar el contenido desde fuera (recarga, restaurar). */
  resetKey: string
  disabled?: boolean
}

function Tool({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Toggle
      size="sm"
      aria-label={label}
      title={label}
      pressed={active}
      disabled={disabled}
      onPressedChange={onClick}
    >
      {children}
    </Toggle>
  )
}

function askLink(editor: Editor) {
  const current = editor.getAttributes("link").href as string | undefined
  const href = window.prompt(
    "URL del enlace (https://, mailto: o tel:)",
    current ?? "https://"
  )
  if (href === null) return
  if (href.trim() === "") {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    return
  }
  editor
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({ href: href.trim() })
    .run()
}

function Toolbar({ editor, tables }: { editor: Editor; tables: boolean }) {
  const c = () => editor.chain().focus()
  const inTable = editor.isActive("table")

  return (
    <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
      <Tool
        label="Deshacer"
        onClick={() => c().undo().run()}
        disabled={!editor.can().undo()}
      >
        <Undo2 />
      </Tool>
      <Tool
        label="Rehacer"
        onClick={() => c().redo().run()}
        disabled={!editor.can().redo()}
      >
        <Redo2 />
      </Tool>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Tool
        label="Título"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => c().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 />
      </Tool>
      <Tool
        label="Subtítulo"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => c().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 />
      </Tool>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Tool
        label="Negrita"
        active={editor.isActive("bold")}
        onClick={() => c().toggleBold().run()}
      >
        <Bold />
      </Tool>
      <Tool
        label="Cursiva"
        active={editor.isActive("italic")}
        onClick={() => c().toggleItalic().run()}
      >
        <Italic />
      </Tool>
      <Tool
        label="Subrayado"
        active={editor.isActive("underline")}
        onClick={() => c().toggleUnderline().run()}
      >
        <Underline />
      </Tool>
      <Tool
        label="Tachado"
        active={editor.isActive("strike")}
        onClick={() => c().toggleStrike().run()}
      >
        <Strikethrough />
      </Tool>
      <Tool
        label="Enlace"
        active={editor.isActive("link")}
        onClick={() => askLink(editor)}
      >
        <Link2 />
      </Tool>
      <Tool
        label="Quitar enlace"
        disabled={!editor.isActive("link")}
        onClick={() => c().unsetLink().run()}
      >
        <Link2Off />
      </Tool>
      <Separator orientation="vertical" className="mx-1 h-6" />
      <Tool
        label="Viñetas"
        active={editor.isActive("bulletList")}
        onClick={() => c().toggleBulletList().run()}
      >
        <List />
      </Tool>
      <Tool
        label="Lista numerada"
        active={editor.isActive("orderedList")}
        onClick={() => c().toggleOrderedList().run()}
      >
        <ListOrdered />
      </Tool>
      <Tool label="Sangría" onClick={() => c().indent().run()}>
        <IndentIncrease />
      </Tool>
      <Tool label="Quitar sangría" onClick={() => c().outdent().run()}>
        <IndentDecrease />
      </Tool>
      <Tool
        label="Cita"
        active={editor.isActive("blockquote")}
        onClick={() => c().toggleBlockquote().run()}
      >
        <Quote />
      </Tool>
      <Tool
        label="Línea divisoria"
        onClick={() => c().setHorizontalRule().run()}
      >
        <Minus />
      </Tool>
      {tables && (
        <>
          <Separator orientation="vertical" className="mx-1 h-6" />
          <Tool
            label="Insertar tabla"
            onClick={() =>
              c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          >
            <Table />
          </Tool>
          {inTable && (
            <div className="flex flex-wrap gap-1 text-xs">
              {[
                ["+ fila", () => c().addRowAfter().run()],
                ["+ columna", () => c().addColumnAfter().run()],
                ["− fila", () => c().deleteRow().run()],
                ["− columna", () => c().deleteColumn().run()],
                ["Eliminar tabla", () => c().deleteTable().run()],
              ].map(([label, run]) => (
                <button
                  key={label as string}
                  type="button"
                  className="rounded border bg-background px-2 py-1 hover:bg-muted"
                  onClick={run as () => void}
                >
                  {label as string}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

const CONTENT_STYLES = cn(
  "min-h-[360px] px-4 py-3 text-sm leading-relaxed outline-none",
  "[&_h2]:mt-3 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2 [&_h3]:text-base [&_h3]:font-bold",
  "[&_li]:my-0.5 [&_ol]:pl-6 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-6",
  "[&_a]:text-sky-700 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-3 [&_blockquote]:italic",
  "[&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:bg-muted [&_th]:p-2",
  "[&_[data-indent='1']]:ml-6 [&_[data-indent='2']]:ml-12 [&_[data-indent='3']]:ml-18"
)

export function RichTextEditor({
  profile,
  value,
  onChange,
  resetKey,
  disabled = false,
}: RICH_TEXT_EDITOR_PROPS) {
  const extensions = useMemo(() => richTextExtensions(profile), [profile])

  const editor = useEditor({
    extensions,
    content: value as object,
    editable: !disabled,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { class: CONTENT_STYLES } },
    onUpdate: ({ editor: e }) => onChange(e.getJSON()),
  })

  // Reemplaza el contenido cuando cambia la fuente (recarga tras 409, restaurar, descartar).
  useEffect(() => {
    if (editor)
      editor.commands.setContent(value as object, { emitUpdate: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al cambiar la fuente
  }, [editor, resetKey])

  useEffect(() => {
    editor?.setEditable(!disabled)
  }, [editor, disabled])

  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      {editor && !disabled && (
        <Toolbar editor={editor} tables={profile === "rich-with-tables"} />
      )}
      <EditorContent editor={editor} />
    </div>
  )
}
