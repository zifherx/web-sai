/**
 * Calcula la próxima versión a partir de los commits desde el último tag vX.Y.Z.
 *   `!` o BREAKING CHANGE → major · feat → minor · fix/perf → patch · resto → sin release
 * Sin tags previos usa la versión de package.json.
 * Uso: node scripts/release/next-version.mjs [--bump auto|patch|minor|major]
 */
import { execFileSync } from "node:child_process"
import { appendFileSync, readFileSync } from "node:fs"

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  }).trim()

const args = process.argv.slice(2)
const requested = args.includes("--bump")
  ? args[args.indexOf("--bump") + 1]
  : "auto"

if (!["auto", "patch", "minor", "major"].includes(requested)) {
  console.error(`--bump inválido: ${requested}`)
  process.exit(1)
}

const lastTag = git(
  "tag",
  "--list",
  "v*",
  "--merged",
  "HEAD",
  "--sort=-v:refname"
)
  .split("\n")
  .find((tag) => /^v\d+\.\d+\.\d+$/.test(tag))

function detectBump(range) {
  const messages = git("log", range, "--format=%B%x00")
    .split("\0")
    .map((message) => message.trim())
    .filter(Boolean)

  let bump = ""
  for (const message of messages) {
    const [header = ""] = message.split("\n")
    const match = /^(\w+)(?:\([^)]*\))?(!)?: /.exec(header)
    if (match?.[2] || /^BREAKING[ -]CHANGE: /m.test(message)) return "major"
    if (match?.[1] === "feat") bump = "minor"
    else if (/^(fix|perf)$/.test(match?.[1] ?? "") && !bump) bump = "patch"
  }
  return bump
}

function increment(version, bump) {
  const [major, minor, patch] = version.split(".").map(Number)
  if (bump === "major") return `${major + 1}.0.0`
  if (bump === "minor") return `${major}.${minor + 1}.0`
  return `${major}.${minor}.${patch + 1}`
}

let version = ""
if (!lastTag) {
  version = JSON.parse(readFileSync("package.json", "utf8")).version
} else {
  const bump = requested === "auto" ? detectBump(`${lastTag}..HEAD`) : requested
  if (bump) version = increment(lastTag.slice(1), bump)
}

console.log(
  version
    ? `Último tag: ${lastTag ?? "ninguno"} → próxima versión: v${version}`
    : `Último tag: ${lastTag}. Sin feat/fix/perf desde entonces: no hay release.`
)
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`)
}
