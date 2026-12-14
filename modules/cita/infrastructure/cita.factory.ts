import { CreateCitaUseCase } from "@/modules/cita/application/use-cases/create-cita.use-case"
import { GetAllCitasUseCase } from "@/modules/cita/application/use-cases/get-all-citas.use-case"
import { GetCitaByIdUseCase } from "@/modules/cita/application/use-cases/get-cita-by-id.use-case"
import { CitaModel } from "@/modules/cita/infrastructure/mongoose/cita.schema"
import { MongooseCitaRepository } from "@/modules/cita/infrastructure/mongoose/mongoose-cita.repository"
import { ClienteModel } from "@/modules/cliente/infrastructure/mongoose/cliente.schema"
import { MongooseClienteRepository } from "@/modules/cliente/infrastructure/mongoose/mongoose-cliente.repository"
import { ResendEmailAdapter } from "@/modules/email/infrastructure/adapters/resend-email.adapter"
import { MongooseSedeRepository } from "@/modules/sede/infrastructure/mongoose/mongoose-sede.repository"
import { SedeModel } from "@/modules/sede/infrastructure/mongoose/sede.schema"

export function citaFactory() {
  const citaRepository = new MongooseCitaRepository(CitaModel)
  const clienteRepository = new MongooseClienteRepository(ClienteModel)
  const sedeRepository = new MongooseSedeRepository(SedeModel)
  const emailAdapter = new ResendEmailAdapter()

  return {
    getAll: new GetAllCitasUseCase(citaRepository),
    getById: new GetCitaByIdUseCase(citaRepository),
    create: new CreateCitaUseCase(
      citaRepository,
      clienteRepository,
      sedeRepository,
      emailAdapter
    ),
  }
}
