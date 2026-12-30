import {
  type ISchedule,
  type SedeEntity,
} from "@/modules/sede/domain/sede.entity"

export interface SedeFilters {
  ciudad?: string
  isActive?: boolean
  isTaller?: boolean
  marcaVentaId?: string
  marcaTallerId?: string
}

export interface ICreateSedeData {
  name: string
  slug: string
  idTiendaNovaly: number
  codexHR: string
  imageUrl: string
  ciudad: string
  address: string
  scheduleRegular: string
  scheduleExtended: string
  horarioVentas: ISchedule
  horarioTaller: ISchedule
  linkHowArrived: string
  marcasDisponiblesVentas: string[]
  marcasDisponiblesTaller: string[]
  coordenadasMapa: {
    latitud: string
    longitud: string
  }
  celularCitas: string
  correoCitas: string
  isTaller: boolean
  isActive: boolean
  createdBy: string
}

export interface IUpdateSedeData extends Partial<ICreateSedeData> {}

export interface ISedeRepository {
  findAll(filters?: SedeFilters): Promise<SedeEntity[]>
  findById(id: string): Promise<SedeEntity | null>
  findBySlug(slug: string): Promise<SedeEntity | null>
  findActive(filters?: Omit<SedeFilters, "isActive">): Promise<SedeEntity[]>
  findByCiudad(ciudad: string): Promise<SedeEntity[]>
  findTalleres(): Promise<SedeEntity[]>
  findByMarcaVentas(marcaId: string): Promise<SedeEntity[]>
  create(data: ICreateSedeData): Promise<SedeEntity>
  update(id: string, data: IUpdateSedeData): Promise<SedeEntity | null>
  delete(id: string): Promise<SedeEntity | null>
}

/** Registros de otros módulos que apuntan a una sede. */
export interface SedeReferencias {
  citas: number
  cotizaciones: number
  reclamos: number
  usuarios: number
}

export interface ISedeReferencesPort {
  count(sedeId: string): Promise<SedeReferencias>
}

/** Páginas públicas que muestran sedes y deben regenerarse al cambiarlas. */
export const SEDE_PUBLIC_PATHS = ["/nosotros/ubicanos", "/posventa/talleres"]
