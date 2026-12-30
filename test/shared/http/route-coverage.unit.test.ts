import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * Cada handler exportado por un controller debe estar conectado a un
 * `route.ts` en app/api. Evita endpoints que existen en el backend pero
 * responden 404 (pasó con `listLegalPagesHandler` y con carrocería).
 */
const ROOT = process.cwd()

function walk(dir: string, match: (file: string) => boolean): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path, match)
    return match(path) ? [path] : []
  })
}

const controllers = walk(join(ROOT, "modules"), (f) =>
  f.endsWith(".controller.ts")
)
const routeSources = walk(join(ROOT, "app", "api"), (f) =>
  f.endsWith("route.ts")
)
  .map((f) => readFileSync(f, "utf8"))
  .join("\n")

const handlers = controllers.flatMap((file) =>
  [
    ...readFileSync(file, "utf8").matchAll(/export function (\w+Handler)\b/g),
  ].map((m) => [m[1] as string, file.replace(ROOT, "")] as const)
)

describe("cobertura de rutas de la API", () => {
  it("hay handlers que revisar", () => {
    expect(handlers.length).toBeGreaterThan(20)
  })

  it.each(handlers)("%s está conectado a un route.ts (%s)", (handler) => {
    expect(routeSources).toMatch(new RegExp(`\\b${handler}\\b`))
  })
})
