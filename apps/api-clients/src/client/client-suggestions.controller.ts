import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { ClientService } from './client.service'
import { GRPC_CLIENT_SERVICE } from '../common/grpc-services'
import type { SuggestionsRequest, ClientListResponse } from '@repo/protos/client'

@Controller()
export class ClientSuggestionsController {
  constructor(private readonly clientService: ClientService) {}

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'Suggestions')
  suggestions(data: SuggestionsRequest): Promise<ClientListResponse> {
    return this.clientService.suggestions(data)
  }
}
