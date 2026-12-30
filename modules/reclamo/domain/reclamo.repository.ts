import { type ReclamoEntity } from "@/modules/reclamo/domain/reclamo.entity"

export interface ReclamoFilters {
  tipoSolicitud?: string
  sedeCodexHR?: string
  sedeIds?: string[]
  fecha?: string
}

export interface ICreateReclamoData {
  fecha: string
  hora: string
  numeroReclamo: string
  tipoDocumento: string
  numeroDocumento: string
  nombres: string
  apellidos: string
  email: string
  celular: string
  departamento: string
  provincia: string
  distrito: string
  direccion: string
  tipoBien: string
  vin: string
  placa: string
  sedeCodexHR: string
  sedeId: string | null
  sedeCompra: string
  sedeDireccion: string
  moneda: string
  importeBien: number
  descripcionBien: string
  tipoSolicitud: string
  detalleSolicitud: string
  pedidoSolicitud: string
  isConforme: boolean
  razonSocial: string
  rucEmpresa: string
}

export interface IReclamoRepository {
  findAll(filters?: ReclamoFilters): Promise<ReclamoEntity[]>
  findById(id: string): Promise<ReclamoEntity | null>
  findLast(): Promise<ReclamoEntity | null>
  create(data: ICreateReclamoData): Promise<ReclamoEntity>
  findSinSede(): Promise<
    {
      id: string
      numeroReclamo: string
      sedeCodexHR: string
      sedeCompra: string
    }[]
  >
  asignarSede(id: string, sedeId: string): Promise<void>
}

export interface ISedeLookupPort {
  findSedeIdByCodexHR(
    codexHR: string,
    sedeCompra?: string
  ): Promise<string | null>
}
