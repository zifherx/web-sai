import { ReclamoEntity } from "@/modules/reclamo/domain/reclamo.entity"
import {
  type ICreateReclamoData,
  type IReclamoRepository,
  type ReclamoFilters,
} from "@/modules/reclamo/domain/reclamo.repository"
import { type ReclamoDocument } from "@/modules/reclamo/infrastructure/mongoose/reclamo.schema"
import { type Model, type QueryFilter, type Types } from "mongoose"

type ReclamoLean = Omit<ReclamoDocument, "_id" | "sedeId"> & {
  _id: Types.ObjectId | string
  sedeId?: Types.ObjectId | string | null
}

export class MongooseReclamoRepository implements IReclamoRepository {
  constructor(private readonly model: Model<ReclamoDocument>) {}

  private toEntity(doc: ReclamoLean): ReclamoEntity {
    return new ReclamoEntity(
      doc._id.toString(),
      doc.fecha,
      doc.hora,
      doc.numeroReclamo,
      doc.tipoDocumento,
      doc.numeroDocumento,
      doc.nombres,
      doc.apellidos,
      doc.email,
      doc.celular,
      doc.departamento,
      doc.provincia,
      doc.distrito,
      doc.direccion,
      doc.tipoBien,
      doc.vin,
      doc.placa,
      doc.sedeCodexHR,
      doc.sedeCompra,
      doc.sedeDireccion,
      doc.moneda,
      doc.importeBien,
      doc.descripcionBien,
      doc.tipoSolicitud,
      doc.detalleSolicitud,
      doc.pedidoSolicitud,
      doc.isConforme,
      doc.razonSocial,
      doc.rucEmpresa,
      doc.createdAt,
      doc.updatedAt,
      doc.sedeId ? doc.sedeId.toString() : null
    )
  }

  private buildQuery(filters?: ReclamoFilters): QueryFilter<ReclamoDocument> {
    if (!filters) return {}
    const query: QueryFilter<ReclamoDocument> = {}
    if (filters.tipoSolicitud) query.tipoSolicitud = filters.tipoSolicitud
    if (filters.sedeCodexHR)
      query.sedeCodexHR = filters.sedeCodexHR.toUpperCase()
    if (filters.sedeIds) query.sedeId = { $in: filters.sedeIds }
    if (filters.fecha) query.fecha = filters.fecha
    return query
  }

  async findAll(filters?: ReclamoFilters): Promise<ReclamoEntity[]> {
    const docs = await this.model
      .find(this.buildQuery(filters))
      .sort({ createdAt: -1 })
      .lean<ReclamoLean[]>()
    return docs.map((d) => this.toEntity(d))
  }

  async findById(id: string): Promise<ReclamoEntity | null> {
    const doc = await this.model.findById(id).lean<ReclamoLean>()
    return doc ? this.toEntity(doc) : null
  }

  async findLast(): Promise<ReclamoEntity | null> {
    const doc = await this.model
      .findOne()
      .sort({ createdAt: -1 })
      .lean<ReclamoLean>()
    return doc ? this.toEntity(doc) : null
  }

  async create(data: ICreateReclamoData): Promise<ReclamoEntity> {
    const doc = await this.model.create(data)
    return this.toEntity(doc.toObject<ReclamoLean>())
  }

  async findSinSede() {
    const docs = await this.model
      .find({ $or: [{ sedeId: null }, { sedeId: { $exists: false } }] })
      .select({ numeroReclamo: 1, sedeCodexHR: 1, sedeCompra: 1 })
      .lean<
        Pick<
          ReclamoLean,
          "_id" | "numeroReclamo" | "sedeCodexHR" | "sedeCompra"
        >[]
      >()
    return docs.map((d) => ({
      id: d._id.toString(),
      numeroReclamo: d.numeroReclamo,
      sedeCodexHR: d.sedeCodexHR,
      sedeCompra: d.sedeCompra ?? "",
    }))
  }

  async asignarSede(id: string, sedeId: string): Promise<void> {
    await this.model.updateOne({ _id: id }, { $set: { sedeId } })
  }
}
