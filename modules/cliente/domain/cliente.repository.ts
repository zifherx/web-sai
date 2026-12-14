import { type ClienteEntity } from "@/modules/cliente/domain/cliente.entity"

type ClienteData = Omit<ClienteEntity, "id" | "createdAt" | "updatedAt">
type ClienteUpdateData = Partial<
  Omit<ClienteEntity, "id" | "createdAt" | "updatedAt">
>

export interface IClienteRepository {
  findByNumeroDocumento(numeroDocumento: string): Promise<ClienteEntity | null>
  findById(id: string): Promise<ClienteEntity | null>
  create(data: ClienteData): Promise<ClienteEntity>
  update(id: string, data: ClienteUpdateData): Promise<ClienteEntity | null>
  upsert(data: ClienteData): Promise<{
    cliente: ClienteEntity
    isNew: boolean
  }>
}
