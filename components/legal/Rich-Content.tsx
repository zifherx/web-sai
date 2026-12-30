import { cn } from "@/lib/utils"
import { type CSSProperties, type ReactNode } from "react"

interface RichMark {
  type: string
  attrs?: Record<string, unknown>
}

interface RichNode {
  type: string
  attrs?: Record<string, unknown>
  content?: RichNode[]
  text?: string
  marks?: RichMark[]
}

const INDENT: Record<number, string> = {
  0: "",
  1: "pl-4",
  2: "pl-8",
  3: "pl-12",
}

const TEXT =
  "text-justify font-textOffice-regular text-sm leading-relaxed text-gray-custom-900 md:text-base"
const HEADING = "font-headOffice-bold text-base text-sky-custom-500 md:text-lg"

const ORDERED_TYPES: Record<string, CSSProperties["listStyleType"]> = {
  "1": "decimal",
  a: "lower-alpha",
  A: "upper-alpha",
  i: "lower-roman",
  I: "upper-roman",
}

function indentOf(node: RichNode): string {
  const raw = Number(node.attrs?.indent ?? 0)
  const level = Number.isFinite(raw)
    ? Math.min(3, Math.max(0, Math.trunc(raw)))
    : 0
  return INDENT[level] ?? ""
}

const SAFE_PROTOCOL = /^(https?:|mailto:|tel:)/i

/** Solo enlaces http(s), mailto, tel o rutas internas; el resto se descarta. */
export function safeHref(value: unknown): string | null {
  if (typeof value !== "string") return null
  const href = value.trim()
  if (href.startsWith("/") && !href.startsWith("//")) return href
  return SAFE_PROTOCOL.test(href) ? href : null
}

function renderText(node: RichNode, key: number): ReactNode {
  let out: ReactNode = node.text ?? ""
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        out = <strong className="font-semibold">{out}</strong>
        break
      case "italic":
        out = <em>{out}</em>
        break
      case "underline":
        out = <u>{out}</u>
        break
      case "strike":
        out = <s>{out}</s>
        break
      case "link": {
        const href = safeHref(mark.attrs?.href)
        if (!href) break
        const external = !href.startsWith("/")
        out = (
          <a
            href={href}
            className="text-sky-custom-500 underline underline-offset-2"
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {out}
          </a>
        )
        break
      }
      default:
        break
    }
  }
  return <span key={key}>{out}</span>
}

function renderChildren(node: RichNode, inList = false): ReactNode[] {
  return (node.content ?? []).map((child, i) => renderNode(child, i, inList))
}

function renderNode(node: RichNode, key: number, inList = false): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key)

    case "hardBreak":
      return <br key={key} />

    case "paragraph": {
      const children = renderChildren(node)
      if (children.length === 0) {
        return inList ? null : (
          <div key={key} className="h-2" aria-hidden="true" />
        )
      }
      return (
        <p key={key} className={cn(TEXT, !inList && indentOf(node))}>
          {children}
        </p>
      )
    }

    case "heading": {
      const level = node.attrs?.level === 3 ? 3 : 2
      const Tag = level === 3 ? "h3" : "h2"
      return (
        <Tag key={key} className={cn(HEADING, indentOf(node), "mt-2")}>
          {renderChildren(node)}
        </Tag>
      )
    }

    case "bulletList":
      return (
        <ul
          key={key}
          className={cn("flex flex-col gap-2 pl-4", indentOf(node))}
        >
          {(node.content ?? []).map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-custom-500"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-2">
                {renderChildren(item, true)}
              </div>
            </li>
          ))}
        </ul>
      )

    case "orderedList": {
      const start = Number(node.attrs?.start ?? 1)
      const type = String(node.attrs?.type ?? "1")
      return (
        <ol
          key={key}
          start={Number.isFinite(start) ? start : 1}
          className={cn("flex flex-col gap-2 pl-9", indentOf(node))}
          style={{ listStyleType: ORDERED_TYPES[type] ?? "decimal" }}
        >
          {(node.content ?? []).map((item, i) => (
            <li
              key={i}
              className={cn(
                TEXT,
                "pl-1 marker:font-semibold marker:text-sky-custom-500"
              )}
            >
              <div className="flex flex-col gap-2">
                {renderChildren(item, true)}
              </div>
            </li>
          ))}
        </ol>
      )
    }

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="flex flex-col gap-2 border-l-4 border-sky-custom-500/40 pl-4 italic"
        >
          {renderChildren(node)}
        </blockquote>
      )

    case "horizontalRule":
      return <hr key={key} className="my-2 border-gray-200" />

    case "table":
      return (
        <div key={key} className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm md:text-base">
            <tbody>{renderChildren(node)}</tbody>
          </table>
        </div>
      )

    case "tableRow":
      return <tr key={key}>{renderChildren(node)}</tr>

    case "tableHeader":
    case "tableCell": {
      const Cell = node.type === "tableHeader" ? "th" : "td"
      const colSpan = Number(node.attrs?.colspan ?? 1)
      const rowSpan = Number(node.attrs?.rowspan ?? 1)
      return (
        <Cell
          key={key}
          colSpan={colSpan > 1 ? colSpan : undefined}
          rowSpan={rowSpan > 1 ? rowSpan : undefined}
          className={cn(
            "border border-gray-200 px-3 py-2 align-top",
            node.type === "tableHeader" && "bg-sky-custom-500/5 font-semibold"
          )}
        >
          <div className="flex flex-col gap-2">
            {renderChildren(node, true)}
          </div>
        </Cell>
      )
    }

    default:
      return null
  }
}

export interface RICH_CONTENT_PROPS {
  content: unknown
  className?: string
}

export function RichContent({ content, className }: RICH_CONTENT_PROPS) {
  const doc = content as RichNode | null
  if (!doc || doc.type !== "doc") return null
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {renderChildren(doc)}
    </div>
  )
}
