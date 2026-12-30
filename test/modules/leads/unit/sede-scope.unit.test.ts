import { GetAllCitasUseCase } from "@/modules/cita/application/use-cases/get-all-citas.use-case"
import { GetCitaByIdUseCase } from "@/modules/cita/application/use-cases/get-cita-by-id.use-case"
import { CitaEntity } from "@/modules/cita/domain/cita.entity"
import { CitaNotFoundError } from "@/modules/cita/domain/cita.errors"
import { type ICitaRepository } from "@/modules/cita/domain/cita.repository"
import { GetCotizacionByIdUseCase } from "@/modules/cotizacion/application/use-cases/get-cotizacion-by-id.use-case"
import { CotizacionNotFoundError } from "@/modules/cotizacion/domain/cotizacion.errors"
import { type ICotizacionRepository } from "@/modules/cotizacion/domain/cotizacion.repository"
import { BackfillReclamoSedeUseCase } from "@/modules/reclamo/application/use-cases/backfill-reclamo-sede.use-case"
import { GetAllReclamosUseCase } from "@/modules/reclamo/application/use-cases/get-all-reclamos.use-case"
import { GetReclamoByIdUseCase } from "@/modules/reclamo/application/use-cases/get-reclamo-by-id.use-case"
import { ReclamoNotFoundError } from "@/modules/reclamo/domain/reclamo.errors"
import {
  type IReclamoRepository,
  type ISedeLookupPort,
} from "@/modules/reclamo/domain/reclamo.repository"
import { describe, expect, it, vi } from "vitest"

const S1 = "65a1b2c3d4e5f6a7b8c9d001"
const S2 = "65a1b2c3d4e5f6a7b8c9d002"
const S3 = "65a1b2c3d4e5f6a7b8c9d003"
const personal = { sedeIds: [S1, S2] }

const cita = (id: string, sedeId: string) =>
  new CitaEntity(
    id,
    "cli",
    "ABC123",
    "10000",
    "marca",
    "",
    "Geely",
    "",
    sedeId,
    "Trujillo",
    "Mantenimiento",
    "",
    "",
    ""
  )

function citaRepo(): ICitaRepository {
  const citas = [cita("c1", S1), cita("c2", S2), cita("c3", S3)]
  return {
    findAll: vi.fn(async (filters) =>
      filters?.sedeIds
        ? citas.filter((c) => filters.sedeIds?.includes(c.sedeId))
        : citas
    ),
    findById: vi.fn(async (id) => citas.find((c) => c.id === id) ?? null),
    create: vi.fn(),
  }
}

describe("A1 · citas por sede", () => {
  it("admin (sin alcance) ve todas", async () => {
    const result = await new GetAllCitasUseCase(citaRepo()).execute({}, null)
    expect(result.map((c) => c.id)).toEqual(["c1", "c2", "c3"])
  })

  it("personal de sede ve solo sus sedes", async () => {
    const repo = citaRepo()
    const result = await new GetAllCitasUseCase(repo).execute({}, personal)
    expect(result.map((c) => c.id)).toEqual(["c1", "c2"])
    expect(repo.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ sedeIds: [S1, S2] })
    )
  })

  it("pedir otra sede por query no amplía el alcance (y no consulta la BD)", async () => {
    const repo = citaRepo()
    const result = await new GetAllCitasUseCase(repo).execute(
      { sedeId: S3 },
      personal
    )
    expect(result).toEqual([])
    expect(repo.findAll).not.toHaveBeenCalled()
  })

  it("detalle de otra sede → 404", async () => {
    const useCase = new GetCitaByIdUseCase(citaRepo())
    await expect(useCase.execute("c1", personal)).resolves.toMatchObject({
      id: "c1",
    })
    await expect(useCase.execute("c3", personal)).rejects.toBeInstanceOf(
      CitaNotFoundError
    )
    await expect(useCase.execute("c3", null)).resolves.toMatchObject({
      id: "c3",
    })
  })
})

describe("A1 · cotizaciones por sede", () => {
  it("detalle de otra sede → 404", async () => {
    const repo = {
      findById: vi.fn(async () => ({ id: "q1", sedeId: S3 })),
    } as unknown as ICotizacionRepository
    await expect(
      new GetCotizacionByIdUseCase(repo).execute("q1", personal)
    ).rejects.toBeInstanceOf(CotizacionNotFoundError)
  })
})

function reclamoRepo(
  reclamos: { id: string; sedeId: string | null }[]
): IReclamoRepository {
  return {
    findAll: vi.fn(async (filters) =>
      reclamos
        .filter(
          (r) => !filters?.sedeIds || filters.sedeIds.includes(r.sedeId ?? "")
        )
        .map((r) => ({ ...r, numeroReclamo: r.id }))
    ),
    findById: vi.fn(async (id) => {
      const r = reclamos.find((x) => x.id === id)
      return r ? { ...r, numeroReclamo: id } : null
    }),
    findLast: vi.fn(),
    create: vi.fn(),
    findSinSede: vi.fn(async () =>
      reclamos
        .filter((r) => !r.sedeId)
        .map((r) => ({
          id: r.id,
          numeroReclamo: `N-${r.id}`,
          sedeCodexHR: r.id === "r-huerfano" ? "NOEXISTE" : "CLUSTER",
          sedeCompra: "",
        }))
    ),
    asignarSede: vi.fn(async () => {}),
  } as unknown as IReclamoRepository
}

describe("A1 · reclamos por sede", () => {
  it("listado filtrado por sede; los reclamos sin sede no los ve el personal", async () => {
    const repo = reclamoRepo([
      { id: "r1", sedeId: S1 },
      { id: "r2", sedeId: null },
      { id: "r3", sedeId: S3 },
    ])
    const result = await new GetAllReclamosUseCase(repo).execute({}, personal)
    expect(result.map((r) => r.id)).toEqual(["r1"])
  })

  it("detalle sin sede → 404 para el personal, visible para admin", async () => {
    const repo = reclamoRepo([{ id: "r2", sedeId: null }])
    const useCase = new GetReclamoByIdUseCase(repo)
    await expect(useCase.execute("r2", personal)).rejects.toBeInstanceOf(
      ReclamoNotFoundError
    )
    await expect(useCase.execute("r2", null)).resolves.toMatchObject({
      id: "r2",
    })
  })

  it("backfill: asigna por código HR y reporta los que no coinciden", async () => {
    const repo = reclamoRepo([
      { id: "r1", sedeId: S1 },
      { id: "r2", sedeId: null },
      { id: "r3", sedeId: null },
      { id: "r-huerfano", sedeId: null },
    ])
    const sedes: ISedeLookupPort = {
      findSedeIdByCodexHR: vi.fn(async (codexHR) =>
        codexHR === "CLUSTER" ? S2 : null
      ),
    }
    const result = await new BackfillReclamoSedeUseCase(repo, sedes).execute()
    expect(result).toEqual({
      revisados: 3,
      actualizados: 2,
      sinCoincidencia: [
        { numeroReclamo: "N-r-huerfano", sedeCodexHR: "NOEXISTE" },
      ],
    })
    expect(repo.asignarSede).toHaveBeenCalledWith("r2", S2)
    // El código repetido se resuelve una sola vez.
    expect(sedes.findSedeIdByCodexHR).toHaveBeenCalledTimes(2)
  })
})
