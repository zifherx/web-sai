import { DomainError } from "@/shared/domain/domain.error"
import { NextResponse } from "next/server"
import { z, ZodError } from "zod"

export interface SuccessResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface ErrorResponse {
  success: false
  message: string
  error: string
  issues?: Record<string, string[] | undefined>
}

export class ResponseFactory {
  // ---- 2XX ------------------------
  static success<T>(
    data: T,
    message = "OK",
    status = 200
  ): NextResponse<SuccessResponse<T>> {
    return NextResponse.json({ success: true, message, data }, { status })
  }

  static created<T>(
    data: T,
    message = "Creado"
  ): NextResponse<SuccessResponse<T>> {
    return ResponseFactory.success(data, message, 201)
  }

  // ---- 4XX | 5xx ------------------------

  static error(err: unknown): NextResponse<ErrorResponse> {
    if (err instanceof DomainError) {
      return NextResponse.json(
        { success: false, message: err.message, error: err.name },
        { status: err.statusCode }
      )
    }

    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Datos inválidos",
          error: "ValidationError",
          issues: z.flattenError(err).fieldErrors as Record<
            string,
            string[] | undefined
          >,
        },
        { status: 422 }
      )
    }

    // Red de seguridad: un id mal formado que escapó a la validación con Zod
    // (Mongoose lanza CastError) es un error del cliente, no un 500.
    if (isCastError(err)) {
      return NextResponse.json(
        {
          success: false,
          message: "Identificador inválido",
          error: "ValidationError",
          issues: { [err.path]: [`Valor inválido para ${err.path}`] },
        },
        { status: 422 }
      )
    }

    if (isInfraUnavailable(err)) {
      console.error("[API] Infra no disponible:", err)
      return NextResponse.json(
        {
          success: false,
          message: "Servicio temporalmente no disponible",
          error: "ServiceUnavailable",
        },
        { status: 503, headers: { "Retry-After": "30" } }
      )
    }

    console.error("[API] Unhandled error:", err)

    const message =
      process.env.NODE_ENV === "development" && err instanceof Error
        ? err.message
        : "Error interno del servidor"

    return NextResponse.json(
      { success: false, message, error: "InternalError" },
      { status: 500 }
    )
  }
}

const INFRA_ERROR_NAMES = new Set([
  "MongoServerSelectionError",
  "MongooseServerSelectionError",
  "MongoNetworkError",
  "MongoNetworkTimeoutError",
  "MongoNotConnectedError",
  "MongoTopologyClosedError",
])

function isInfraUnavailable(err: unknown): boolean {
  return err instanceof Error && INFRA_ERROR_NAMES.has(err.name)
}

function isCastError(err: unknown): err is Error & { path: string } {
  return (
    err instanceof Error &&
    err.name === "CastError" &&
    typeof (err as { path?: unknown }).path === "string"
  )
}
