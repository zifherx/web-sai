# Cómo contribuir a web-sai

## Flujo de ramas

`feature/*` → **develop** (squash) → **release** → **main**. Los hotfix salen de
`main` como `hotfix/*` y vuelven a `release` y `main`. El job `branch-flow` del
CI rechaza cualquier otro origen.

## Commits y títulos de PR

[Conventional Commits](https://www.conventionalcommits.org/es/), validado por
commitlint en el hook `commit-msg` y en el job `pr-title`:

```
tipo(alcance): descripción
feat(sede): CMS de sedes con vista en tabla y tarjetas
fix(media): renombrar no guardaba el nombre en la BD
```

Tipos: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`,
`chore`, `revert`. Un `!` (`feat(auth)!:`) o `BREAKING CHANGE:` en el cuerpo
marca un cambio incompatible. Como develop usa squash, **el título del PR es el
commit que queda**: cuídalo.

## Hooks locales (Husky)

Se instalan solos con `pnpm install`.

| Hook         | Qué hace                                                                       |
| ------------ | ------------------------------------------------------------------------------ |
| `pre-commit` | ESLint + Prettier solo sobre los archivos del commit (lint-staged)             |
| `commit-msg` | Valida el formato del mensaje                                                  |
| `pre-push`   | `pnpm typecheck && pnpm test` (saltar en una urgencia: `git push --no-verify`) |

## Calidad

```bash
pnpm check          # tipos + lint + tests unitarios
pnpm test:coverage  # el CI falla si la cobertura baja del piso de vitest.config.ts
pnpm e2e            # Playwright contra localhost (levanta pnpm dev)
E2E_BASE_URL=https://www.sai-dev.ziphonex.com pnpm e2e
```

## Releases

Cada merge a `main` corre `.github/workflows/release.yml`: calcula la versión
con `scripts/release/next-version.mjs` (feat → minor, fix/perf → patch, `!` →
major), crea el tag `vX.Y.Z` y un GitHub Release con las notas generadas desde
los títulos de los PR. No hace commits en `main`. Para forzar un incremento:
Actions → Release → Run workflow.
