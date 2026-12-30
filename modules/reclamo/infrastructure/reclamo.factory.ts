import { BackfillReclamoSedeUseCase } from "@/modules/reclamo/application/use-cases/backfill-reclamo-sede.use-case"
import { CreateReclamoUseCase } from "@/modules/reclamo/application/use-cases/create-reclamo.use-case"
import { GetAllReclamosUseCase } from "@/modules/reclamo/application/use-cases/get-all-reclamos.use-case"
import { GetReclamoByIdUseCase } from "@/modules/reclamo/application/use-cases/get-reclamo-by-id.use-case"
import { MongooseSedeLookupAdapter } from "@/modules/reclamo/infrastructure/adapters/mongoose-sede-lookup.adapter"
import { MongooseReclamoRepository } from "@/modules/reclamo/infrastructure/mongoose/mongoose-reclamo.repository"
import { ReclamoModel } from "@/modules/reclamo/infrastructure/mongoose/reclamo.schema"

export function reclamoFactory() {
  const repository = new MongooseReclamoRepository(ReclamoModel)
  const sedes = new MongooseSedeLookupAdapter()

  return {
    getAll: new GetAllReclamosUseCase(repository),
    getById: new GetReclamoByIdUseCase(repository),
    create: new CreateReclamoUseCase(repository, sedes),
    backfillSede: new BackfillReclamoSedeUseCase(repository, sedes),
  }
}
