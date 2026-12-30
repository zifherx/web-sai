import {
  type CreateReclamoDTO,
  type ReclamoResponseDTO,
} from "@/modules/reclamo/application/dto/reclamo.dto"
import { ReclamoMapper } from "@/modules/reclamo/application/reclamo.mapper"
import { ReclamoEntity } from "@/modules/reclamo/domain/reclamo.entity"
import {
  type IReclamoRepository,
  type ISedeLookupPort,
} from "@/modules/reclamo/domain/reclamo.repository"

export class CreateReclamoUseCase {
  constructor(
    private readonly repository: IReclamoRepository,
    private readonly sedes: ISedeLookupPort
  ) {}

  async execute(dto: CreateReclamoDTO): Promise<ReclamoResponseDTO> {
    const fecha = ReclamoEntity.generarFecha()
    const hora = ReclamoEntity.generarHora()
    const [correlativo, sedeId] = await Promise.all([
      this.resolverCorrelativo(),
      // La sede se resuelve en el servidor: el formulario público no la envía
      // y no conviene confiar en un id que venga del cliente.
      this.sedes.findSedeIdByCodexHR(dto.sedeCodexHR, dto.sedeCompra),
    ])
    const numeroReclamo = ReclamoEntity.generarNumeroReclamo(
      dto.sedeCodexHR,
      fecha,
      correlativo
    )

    const created = await this.repository.create({
      fecha,
      hora,
      numeroReclamo,
      tipoDocumento: dto.tipoDocumento,
      numeroDocumento: dto.numeroDocumento,
      nombres: dto.nombres,
      apellidos: dto.apellidos,
      email: dto.email ?? "",
      celular: dto.celular ?? "",
      departamento: dto.departamento ?? "",
      provincia: dto.provincia ?? "",
      distrito: dto.distrito ?? "",
      direccion: dto.direccion ?? "",
      tipoBien: dto.tipoBien,
      vin: dto.vin ?? "",
      placa: dto.placa ?? "",
      sedeCodexHR: dto.sedeCodexHR.toUpperCase(),
      sedeId,
      sedeCompra: dto.sedeCompra ?? "",
      sedeDireccion: dto.sedeDireccion ?? "",
      moneda: dto.moneda ?? "pen",
      importeBien: dto.importeBien ?? 0,
      descripcionBien: dto.descripcionBien,
      tipoSolicitud: dto.tipoSolicitud,
      detalleSolicitud: dto.detalleSolicitud,
      pedidoSolicitud: dto.pedidoSolicitud,
      isConforme: dto.isConforme,
      razonSocial: dto.razonSocial ?? "",
      rucEmpresa: dto.rucEmpresa ?? "",
    })

    return ReclamoMapper.toDTO(created)
  }

  /**
   * Calcula el próximo correlativo leyendo el último reclamo en BD.
   *
   * @warning Race condition: en alta concurrencia dos requests simultáneos
   * pueden leer el mismo "último" y generar números duplicados.
   * Solución definitiva: contador atómico con `$inc` en MongoDB.
   */
  private async resolverCorrelativo(): Promise<number> {
    const ultimo = await this.repository.findLast()
    if (!ultimo) return 1

    const partes = ultimo.numeroReclamo.split("-")
    const ultimoNum = parseInt(partes[partes.length - 1], 10)
    return isNaN(ultimoNum) ? 1 : ultimoNum + 1
  }
}
