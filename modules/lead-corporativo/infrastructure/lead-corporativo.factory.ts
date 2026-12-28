import { CreateLeadCorporativoUseCase } from "@/modules/lead-corporativo/application/use-cases/create-leadcorporativo.use-case"
import { GetAllLeadsCorporativosUseCase } from "@/modules/lead-corporativo/application/use-cases/get-all-leadscorporativos.use-case"
import { GetLeadCorporativoByIdUseCase } from "@/modules/lead-corporativo/application/use-cases/get-leadcorporativo-by-id.use-case"
import { LeadCorporativoModel } from "@/modules/lead-corporativo/infrastructure/mongoose/lead-corporativo.schema"
import { MongooseLeadCorporativoRepository } from "@/modules/lead-corporativo/infrastructure/mongoose/mongoose-lead-corporativo.repository"

export function leadCorporativoFactory() {
  const repository = new MongooseLeadCorporativoRepository(LeadCorporativoModel)

  return {
    getAll: new GetAllLeadsCorporativosUseCase(repository),
    getById: new GetLeadCorporativoByIdUseCase(repository),
    create: new CreateLeadCorporativoUseCase(repository),
  }
}
