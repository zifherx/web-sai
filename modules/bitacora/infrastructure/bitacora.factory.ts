import { GetAllBitacorasUseCase } from "@/modules/bitacora/application/use-cases/get-all-bitacoras.use-case"
import { type IBitacoraLogPort } from "@/modules/bitacora/domain/bitacora.repository"
import { BitacoraLogger } from "@/modules/bitacora/infrastructure/logger/bitacora.logger"
import { BitacoraModel } from "@/modules/bitacora/infrastructure/mongoose/bitacora.schema"
import { MongooseBitacoraRepository } from "@/modules/bitacora/infrastructure/mongoose/mongoose-bitacora.repository"

export function bitacoraFactory() {
  const repository = new MongooseBitacoraRepository(BitacoraModel)
  return {
    getAll: new GetAllBitacorasUseCase(repository),
  }
}

export function createBitacoraLogger(): IBitacoraLogPort {
  const repository = new MongooseBitacoraRepository(BitacoraModel)
  return new BitacoraLogger(repository)
}
