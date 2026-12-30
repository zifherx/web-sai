import { CotizacionEntity } from "@/modules/cotizacion/domain/cotizacion.entity"
import {
  type CotizacionFilters,
  type ICotizacionRepository,
  type ICreateCotizacionData,
} from "@/modules/cotizacion/domain/cotizacion.repository"
import { type CotizacionDocument } from "@/modules/cotizacion/infrastructure/mongoose/cotizacion.schema"
import {
  isPopulated,
  refId,
  type RefValue,
} from "@/shared/infrastructure/mongoose/populated"
import { type Model, type QueryFilter, type Types } from "mongoose"

const POPULATE_COTIZACION_OPTIONS = [
  {
    path: "clienteId",
    select: "name tipoDocumento numeroDocumento celular email",
  },
  {
    path: "vehiculoId",
    select: "name slug imageUrl precioBase",
    populate: { path: "marca", select: "name" },
  },
  {
    path: "sedeId",
    select: "name ciudad codexHR",
  },
]

interface ClienteRef {
  name: string
  tipoDocumento: string
  numeroDocumento: string
  celular: string
  email: string
}
interface VehiculoRef {
  name: string
  slug: string
  imageUrl: string
  precioBase: number
  marca?: RefValue<{ name: string }>
}
interface SedeRef {
  name: string
  ciudad: string
  codexHR: string
}

type CotizacionLean = Omit<
  CotizacionDocument,
  "clienteId" | "vehiculoId" | "sedeId" | "_id"
> & {
  _id: Types.ObjectId | string
  clienteId: RefValue<ClienteRef>
  vehiculoId: RefValue<VehiculoRef>
  sedeId: RefValue<SedeRef>
}

export class MongooseCotizacionRepository implements ICotizacionRepository {
  constructor(private readonly model: Model<CotizacionDocument>) {}

  private toEntity(doc: CotizacionLean): CotizacionEntity {
    const { clienteId: cliente, vehiculoId: vehiculo, sedeId: sede } = doc

    return new CotizacionEntity(
      doc._id.toString(),
      refId(cliente),
      refId(vehiculo),
      refId(sede),
      doc.ciudad,
      doc.intencionCompra,
      doc.utmSource || undefined,
      doc.utmMedium || undefined,
      doc.utmCampaign || undefined,
      doc.utmTerm || undefined,
      doc.utmContent || undefined,
      doc.urlCampana || undefined,
      isPopulated<ClienteRef>(cliente)
        ? {
            id: cliente._id.toString(),
            name: cliente.name,
            tipoDocumento: cliente.tipoDocumento,
            numeroDocumento: cliente.numeroDocumento,
            celular: cliente.celular,
            email: cliente.email,
          }
        : undefined,
      isPopulated<VehiculoRef>(vehiculo)
        ? {
            id: vehiculo._id.toString(),
            name: vehiculo.name,
            slug: vehiculo.slug,
            imageUrl: vehiculo.imageUrl,
            precioBase: vehiculo.precioBase,
            // Antes leía `marcaId` (no existe en Vehiculo): la marca salía vacía.
            marca: isPopulated<{ name: string }>(vehiculo.marca)
              ? vehiculo.marca.name
              : "",
          }
        : undefined,
      isPopulated<SedeRef>(sede)
        ? {
            id: sede._id.toString(),
            name: sede.name,
            ciudad: sede.ciudad,
            codexHR: sede.codexHR,
          }
        : undefined,
      doc.createdAt,
      doc.updatedAt
    )
  }

  private buildQuery(
    filters?: CotizacionFilters
  ): QueryFilter<CotizacionDocument> {
    if (!filters) return {}
    const query: QueryFilter<CotizacionDocument> = {}

    if (filters.from && filters.to) {
      query.createdAt = {
        $gte: new Date(filters.from),
        $lte: new Date(filters.to),
      }
    }
    if (filters.sedeIds) query.sedeId = { $in: filters.sedeIds }
    if (filters.intencionCompra) query.intencionCompra = filters.intencionCompra
    if (filters.utmSource) query.utmSource = filters.utmSource
    if (filters.utmCampaign) query.utmCampaign = filters.utmCampaign

    return query
  }

  async findAll(filters?: CotizacionFilters): Promise<CotizacionEntity[]> {
    const docs = await this.model
      .find(this.buildQuery(filters))
      .sort({ createdAt: -1 })
      .populate(POPULATE_COTIZACION_OPTIONS)
      .lean<CotizacionLean[]>()
    return docs.map((d) => this.toEntity(d))
  }

  async findById(id: string): Promise<CotizacionEntity | null> {
    const doc = await this.model
      .findById(id)
      .populate(POPULATE_COTIZACION_OPTIONS)
      .lean<CotizacionLean>()
    return doc ? this.toEntity(doc) : null
  }

  async create(data: ICreateCotizacionData): Promise<CotizacionEntity> {
    const doc = await this.model.create({
      clienteId: data.clienteId,
      vehiculoId: data.vehiculoId,
      sedeId: data.sedeId,
      ciudad: data.ciudad,
      intencionCompra: data.intencionCompra,
      utmSource: data.utmSource ?? "",
      utmMedium: data.utmMedium ?? "",
      utmCampaign: data.utmCampaign ?? "",
      utmTerm: data.utmTerm ?? "",
      utmContent: data.utmContent ?? "",
      urlCampana: data.urlCampana ?? "",
    })
    return this.toEntity(doc.toObject<CotizacionLean>())
  }
}
