import { type SystemEmailResponseDTO } from "@/modules/system-email/application/dto/system-email.dto"
import { SystemEmailMapper } from "@/modules/system-email/application/system-email.mapper"
import { type ISystemEmailRepository } from "@/modules/system-email/domain/system-email.repository"

export class GetAllSystemEmailsUseCase {
  constructor(private readonly repository: ISystemEmailRepository) {}

  async execute(): Promise<SystemEmailResponseDTO[]> {
    const items = await this.repository.findAll()
    return SystemEmailMapper.toDTOList(items)
  }
}
