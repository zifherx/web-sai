import { CitaEntity } from "@/modules/cita/domain/cita.entity"
import {
  type CitaFilters,
  type ICitaRepository,
  type ICreateCitaData,
} from "@/modules/cita/domain/cita.repository"
import { type CitaDocument } from "@/modules/cita/infrastructure/mongoose/cita.schema"
import {
  isPopulated,
  refId,
  type RefValue,
} from "@/shared/infrastructure/mongoose/populated"
import { type Model, type QueryFilter, type Types } from "mongoose"

const POPULATE_OPTIONS = [
  {
    path: "clienteId",
    select: "name tipoDocumento numeroDocumento celular email",
  },
  {
    path: "marcaId",
    select: "name slug imageUrl",
  },
  {
    path: "modeloId",
    select: "name slug imageUrl",
  },
  {
    path: "sedeId",
    select: "name ciudad codexHR address celularCitas",
  },
]

interface ClienteRef {
  name: string
  tipoDocumento: string
  numeroDocumento: string
  celular: string
  email: string
}
interface ImagenRef {
  name: string
  slug: string
  imageUrl: string
}
interface SedeRef {
  name: string
  ciudad: string
  codexHR: string
  address: string
  celularCitas?: string
}

type CitaLean = Omit<
  CitaDocument,
  "clienteId" | "marcaId" | "modeloId" | "sedeId" | "_id"
> & {
  _id: Types.ObjectId | string
  clienteId: RefValue<ClienteRef>
  marcaId: RefValue<ImagenRef>
  modeloId: RefValue<ImagenRef>
  sedeId: RefValue<SedeRef>
}

export class MongooseCitaRepository implements ICitaRepository {
  constructor(private readonly model: Model<CitaDocument>) {}

  private toEntity(doc: CitaLean): CitaEntity {
    const { clienteId: cliente, marcaId: marca, modeloId: modelo } = doc
    const concesionario = doc.sedeId

    return new CitaEntity(
      doc._id.toString(),
      refId(cliente),
      doc.placa,
      doc.kilometraje,
      refId(marca),
      refId(modelo),
      doc.marcaFlat,
      doc.modeloFlat,
      refId(concesionario),
      doc.ciudadSede,
      doc.tipoServicio,
      doc.comentario,
      doc.whatsappMessage,
      doc.whatsappContact,
      // Campos populados opcionales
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
      isPopulated<ImagenRef>(marca)
        ? {
            id: marca._id.toString(),
            name: marca.name,
            slug: marca.slug,
            imageUrl: marca.imageUrl,
          }
        : undefined,
      isPopulated<ImagenRef>(modelo)
        ? {
            id: modelo._id.toString(),
            name: modelo.name,
            slug: modelo.slug,
            imageUrl: modelo.imageUrl,
          }
        : undefined,
      isPopulated<SedeRef>(concesionario)
        ? {
            id: concesionario._id.toString(),
            name: concesionario.name,
            ciudad: concesionario.ciudad,
            codexHR: concesionario.codexHR,
            address: concesionario.address,
            celularCitas: concesionario.celularCitas ?? "",
          }
        : undefined,
      doc.createdAt,
      doc.updatedAt
    )
  }

  private buildQuery(filters?: CitaFilters): QueryFilter<CitaDocument> {
    if (!filters) return {}
    const query: QueryFilter<CitaDocument> = {}
    if (filters.sedeIds) query.sedeId = { $in: filters.sedeIds }
    if (filters.tipoServicio) query.tipoServicio = filters.tipoServicio
    if (filters.from && filters.to) {
      query.createdAt = {
        $gte: new Date(filters.from),
        $lte: new Date(filters.to),
      }
    }
    return query
  }

  // Queries

  async findAll(filters?: CitaFilters): Promise<CitaEntity[]> {
    const docs = await this.model
      .find(this.buildQuery(filters))
      .sort({ createdAt: -1 })
      .populate(POPULATE_OPTIONS)
      .lean<CitaLean[]>()
    return docs.map((d) => this.toEntity(d))
  }

  async findById(id: string): Promise<CitaEntity | null> {
    const doc = await this.model
      .findById(id)
      .populate(POPULATE_OPTIONS)
      .lean<CitaLean>()
    return doc ? this.toEntity(doc) : null
  }

  async create(data: ICreateCitaData): Promise<CitaEntity> {
    const doc = await this.model.create({
      clienteId: data.clienteId,
      placa: data.placa,
      kilometraje: data.kilometraje,
      marcaId: data.marcaId,
      modeloId: data.modeloId || null,
      marcaFlat: data.marcaFlat,
      modeloFlat: data.modeloFlat,
      sedeId: data.sedeId,
      ciudadSede: data.ciudadSede,
      tipoServicio: data.tipoServicio,
      comentario: data.comentario,
      whatsappMessage: data.whatsappMessage,
      whatsappContact: data.whatsappContact,
    })
    return this.toEntity(doc.toObject<CitaLean>())
  }
}
