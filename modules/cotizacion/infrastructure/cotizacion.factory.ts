import { ClienteModel } from "@/modules/cliente/infrastructure/mongoose/cliente.schema"
import { MongooseClienteRepository } from "@/modules/cliente/infrastructure/mongoose/mongoose-cliente.repository"
import { CreateCotizacionUseCase } from "@/modules/cotizacion/application/use-cases/create-cotizacion.use-case"
import { GetAllCotizacionesUseCase } from "@/modules/cotizacion/application/use-cases/get-all-cotizaciones.use-case"
import { GetCotizacionByIdUseCase } from "@/modules/cotizacion/application/use-cases/get-cotizacion-by-id.use-case"
import { CotizacionModel } from "@/modules/cotizacion/infrastructure/mongoose/cotizacion.schema"
import { MongooseCotizacionRepository } from "@/modules/cotizacion/infrastructure/mongoose/mongoose-cotizacion.repository"

export function cotizacionFactory() {
  const cotizacionRepository = new MongooseCotizacionRepository(CotizacionModel)
  const clienteRepository = new MongooseClienteRepository(ClienteModel)

  return {
    getAll: new GetAllCotizacionesUseCase(cotizacionRepository),
    getById: new GetCotizacionByIdUseCase(cotizacionRepository),
    create: new CreateCotizacionUseCase(
      cotizacionRepository,
      clienteRepository
    ),
  }
}
