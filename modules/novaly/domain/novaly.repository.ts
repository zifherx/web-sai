import {
  type NovalyLeadResult,
  type NovalyPayload,
} from "@/modules/novaly/domain/novaly.types"

export interface INovalyClient {
  enviarLead(payload: NovalyPayload): Promise<NovalyLeadResult>
}
