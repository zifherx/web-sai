/**
 * Formato de commits (y de títulos de PR, porque develop usa squash):
 *   tipo(alcance): descripción en minúscula
 *   feat(sede): CMS de sedes con vista en tabla y tarjetas
 *   fix(media): renombrar no guardaba el nombre en la BD
 * Tipos: feat, fix, perf, refactor, docs, test, build, ci, chore, revert.
 * El alcance es opcional; conviene usar el módulo (sede, media, legal, auth…).
 */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Mensajes en español: no forzar mayúsculas/minúsculas del asunto.
    "subject-case": [0],
    "header-max-length": [2, "always", 100],
    "body-max-line-length": [1, "always", 120],
    "scope-enum": [
      1,
      "always",
      [
        "auth",
        "rol",
        "usuario",
        "sede",
        "media",
        "portada",
        "marca",
        "vehiculo",
        "carroceria",
        "legal",
        "cita",
        "cotizacion",
        "reclamo",
        "lead",
        "novaly",
        "email",
        "seo",
        "ui",
        "cms",
        "web",
        "infra",
        "deps",
        "ci",
        "release",
      ],
    ],
  },
}

export default config
