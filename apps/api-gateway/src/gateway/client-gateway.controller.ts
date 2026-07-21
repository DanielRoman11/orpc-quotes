import { Controller, Inject } from '@nestjs/common'
import { ClientGrpc } from '@nestjs/microservices'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { lastValueFrom } from 'rxjs'

@Controller()
export class ClientGatewayController {
  constructor(@Inject('CLIENTS_GRPC_CLIENT') private clientGrpc: ClientGrpc) {}

  private grpcService() {
    return this.clientGrpc.getService('ClientService') as {
      findAll(input: Record<string, unknown>): never
      findById(input: Record<string, unknown>): never
      create(input: Record<string, unknown>): never
      update(input: Record<string, unknown>): never
      delete(input: Record<string, unknown>): never
      suggestions(input: Record<string, unknown>): never
    }
  }

  @Implement(contract.client)
  client() {
    const svc = this.grpcService()
    return {
      create: implement(contract.client.create).handler(async ({ input }) => {
        return (await lastValueFrom(svc.create(input))) as never
      }),
      list: implement(contract.client.list).handler(async () => {
        const result = await lastValueFrom(svc.findAll({}))
        return (result as { clients: never[] }).clients
      }),
      suggestions: implement(contract.client.suggestions).handler(async ({ input }) => {
        const result = await lastValueFrom(svc.suggestions({ companyName: input.companyName }))
        return (result as { clients: never[] }).clients
      }),
      find: implement(contract.client.find).handler(async ({ input }) => {
        return (await lastValueFrom(svc.findById({ id: input.id }))) as never
      }),
      update: implement(contract.client.update).handler(async ({ input }) => {
        return (await lastValueFrom(svc.update(input))) as never
      }),
      remove: implement(contract.client.remove).handler(async ({ input }) => {
        await lastValueFrom(svc.delete({ id: input.id }))
      }),
    }
  }
}
