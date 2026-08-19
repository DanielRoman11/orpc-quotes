import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { ClientService } from './client.service'
import { GRPC_CLIENT_SERVICE } from '../common/grpc-services'
import type {
  CreateClientRequest,
  UpdateClientRequest,
  FindAllClientsRequest,
  FindByIdRequest,
  DeleteRequest,
  ClientResponse,
  ClientListResponse,
} from '@repo/protos/client'

@Controller()
export class ClientCrudController {
  constructor(private readonly clientService: ClientService) {}

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'Create')
  create(data: CreateClientRequest): Promise<ClientResponse> {
    return this.clientService.create(data)
  }

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'FindAll')
  findAll(data: FindAllClientsRequest): Promise<ClientListResponse> {
    return this.clientService.findAll(data)
  }

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'FindById')
  findById(data: FindByIdRequest): Promise<ClientResponse> {
    return this.clientService.findById(data)
  }

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'Update')
  update(data: UpdateClientRequest): Promise<ClientResponse> {
    return this.clientService.update(data)
  }

  @GrpcMethod(GRPC_CLIENT_SERVICE, 'Delete')
  async delete(data: DeleteRequest): Promise<void> {
    await this.clientService.remove(data)
  }
}
