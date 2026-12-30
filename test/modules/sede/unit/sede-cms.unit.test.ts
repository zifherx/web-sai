import { UpdateMarcaSchema } from "@/modules/marca/application/dto/marca.dto"
import { UpdatePortadaSchema } from "@/modules/portada/application/dto/portada.dto"
import {
  CreateSedeSchema,
  SedeFiltersSchema,
  UpdateSedeSchema,
} from "@/modules/sede/application/dto/sede.dto"
import { CreateSedeUseCase } from "@/modules/sede/application/use-cases/create-sede.use-case"
import { DeleteSedeUseCase } from "@/modules/sede/application/use-cases/delete-sede.use-case"
import { UpdateSedeUseCase } from "@/modules/sede/application/use-cases/update-sede.use-case"
import { SedeEntity } from "@/modules/sede/domain/sede.entity"
import { SedeEnUsoError } from "@/modules/sede/domain/sede.errors"
import type {
  ISedeReferencesPort,
  ISedeRepository,
} from "@/modules/sede/domain/sede.repository"
import { UpdateVehiculoSchema } from "@/modules/vehiculo/application/dto/vehiculo.dto"
import type { IContentCache } from "@/shared/domain/ports/content-cache.port"
import type { IMediaLink } from "@/shared/domain/ports/media-link.port"
import { describe, expect, it, vi } from "vitest"

const IMG_A = "https://app1.ufs.sh/f/imagen-a"
const IMG_B = "https://app1.ufs.sh/f/imagen-b"

function sede(
  overrides: Partial<{ id: string; imageUrl: string; slug: string }> = {}
) {
  const horario = { scheduleRegular: "L-V 9-18", scheduleExtended: "" }
  return new SedeEntity(
    overrides.id ?? "s1",
    "Trujillo España",
    overrides.slug ?? "trujillo-espana",
    3,
    "tru01",
    overrides.imageUrl ?? IMG_A,
    "Trujillo",
    "Av. España 123",
    "",
    "",
    horario,
    horario,
    "https://maps.app.goo.gl/x",
    [],
    [],
    { latitud: "-8.1", longitud: "-79.0" },
    "51999999999",
    "citas@sai.pe",
    true,
    true,
    "u1"
  )
}

function deps(actual = sede()) {
  const repo = {
    findById: vi.fn(async () => actual),
    findBySlug: vi.fn(async () => null),
    create: vi.fn(async () => actual),
    update: vi.fn(async (_id: string, data: { imageUrl?: string }) =>
      sede({ imageUrl: data.imageUrl ?? actual.imageUrl })
    ),
    delete: vi.fn(async () => actual),
  } as unknown as ISedeRepository
  const media: IMediaLink = {
    syncField: vi.fn(async () => {}),
    releaseEntity: vi.fn(async () => {}),
  }
  const cache: IContentCache = { invalidatePaths: vi.fn() }
  return { repo, media, cache }
}

const body = {
  name: "Trujillo España",
  slug: "trujillo-espana",
  idTiendaNovaly: 3,
  codexHR: "TRU01",
  ciudad: "Trujillo",
  address: "Av. España 123",
  horarioVentas: { scheduleRegular: "L-V 9-18", scheduleExtended: "" },
  linkHowArrived: "https://maps.app.goo.gl/x",
  coordenadasMapa: { latitud: "-8.1", longitud: "-79.0" },
  correoCitas: "citas@sai.pe",
}

describe("Sede · DTOs", () => {
  it("crear aplica defaults (imagen vacía = imagen por defecto)", () => {
    const dto = CreateSedeSchema.parse(body)
    expect(dto).toMatchObject({
      imageUrl: "",
      isActive: true,
      isTaller: false,
      codexHR: "tru01",
      marcasDisponiblesVentas: [],
    })
  })

  it("un taller exige horario de taller; una sede de ventas no", () => {
    expect(
      CreateSedeSchema.safeParse({ ...body, isTaller: true }).success
    ).toBe(false)
    expect(
      CreateSedeSchema.safeParse({
        ...body,
        isTaller: true,
        horarioTaller: { scheduleRegular: "L-S 8-17", scheduleExtended: "" },
      }).success
    ).toBe(true)
  })

  it("PATCH parcial no inyecta defaults (antes borraba marcas e isTaller)", () => {
    expect(UpdateSedeSchema.parse({ isActive: false })).toEqual({
      isActive: false,
    })
  })

  it('los filtros booleanos respetan "false" (antes z.coerce lo volvía true)', () => {
    expect(SedeFiltersSchema.parse({ isTaller: "false" }).isTaller).toBe(false)
    expect(SedeFiltersSchema.parse({ isTaller: "true" }).isTaller).toBe(true)
    expect(SedeFiltersSchema.parse({}).isTaller).toBeUndefined()
  })

  it("portada, marca y vehículo: un PATCH sin isActive ya no reactiva ni resetea flags", () => {
    expect(UpdatePortadaSchema.parse({})).toEqual({})
    expect(UpdateMarcaSchema.parse({})).toEqual({})
    expect(UpdateVehiculoSchema.parse({})).toEqual({})
  })
})

describe("Sede · casos de uso del CMS", () => {
  it("crear vincula la imagen con la biblioteca e invalida Ubícanos y Talleres", async () => {
    const { repo, media, cache } = deps()
    await new CreateSedeUseCase(repo, media, cache).execute(
      CreateSedeSchema.parse(body),
      "u1"
    )
    expect(media.syncField).toHaveBeenCalledWith(
      { entityType: "sede", entityId: "s1", fieldName: "imageUrl" },
      null,
      IMG_A
    )
    expect(cache.invalidatePaths).toHaveBeenCalledWith([
      "/nosotros/ubicanos",
      "/posventa/talleres",
    ])
  })

  it("cambiar la imagen libera la anterior y vincula la nueva", async () => {
    const { repo, media, cache } = deps()
    await new UpdateSedeUseCase(repo, media, cache).execute("s1", {
      imageUrl: IMG_B,
    })
    expect(media.syncField).toHaveBeenCalledWith(
      { entityType: "sede", entityId: "s1", fieldName: "imageUrl" },
      IMG_A,
      IMG_B
    )
  })

  it("activar/desactivar no toca la biblioteca", async () => {
    const { repo, media, cache } = deps()
    await new UpdateSedeUseCase(repo, media, cache).execute("s1", {
      isActive: false,
    })
    expect(media.syncField).not.toHaveBeenCalled()
    expect(cache.invalidatePaths).toHaveBeenCalled()
  })

  it("no elimina una sede con citas o usuarios (409) y no borra nada", async () => {
    const { repo, media, cache } = deps()
    const refs: ISedeReferencesPort = {
      count: vi.fn(async () => ({
        citas: 4,
        cotizaciones: 0,
        reclamos: 0,
        usuarios: 1,
      })),
    }
    const error = await new DeleteSedeUseCase(repo, refs, media, cache)
      .execute("s1")
      .catch((e: unknown) => e)
    expect(error).toBeInstanceOf(SedeEnUsoError)
    expect((error as Error).message).toContain("4 citas, 1 usuarios asignados")
    expect(repo.delete).not.toHaveBeenCalled()
  })

  it("elimina una sede sin referencias y libera su imagen", async () => {
    const { repo, media, cache } = deps()
    const refs: ISedeReferencesPort = {
      count: vi.fn(async () => ({
        citas: 0,
        cotizaciones: 0,
        reclamos: 0,
        usuarios: 0,
      })),
    }
    await new DeleteSedeUseCase(repo, refs, media, cache).execute("s1")
    expect(repo.delete).toHaveBeenCalledWith("s1")
    expect(media.releaseEntity).toHaveBeenCalledWith("sede", "s1")
  })
})
