import { Controller, Inject } from '@nestjs/common'
import { ClientGrpc } from '@nestjs/microservices'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'

@Controller()
export class ProductGatewayController {
  constructor(@Inject('PRODUCTS_GRPC_CLIENT') private clientGrpc: ClientGrpc) {}

  private grpcService() {
    return this.clientGrpc.getService('ProductService') as Record<string, (input: any) => any>
  }

  @Implement(contract.product)
  product() {
    const svc = this.grpcService()
    return {
      suggestions: implement(contract.product.suggestions).handler(async ({ input }) => {
        return svc.suggestions({ description: input.description }) as any
      }),
      create: implement(contract.product.create).handler(async ({ input }) => {
        return svc.create(input) as any
      }),
      list: implement(contract.product.list).handler(async ({ input }) => {
        const result = await (svc.findAll(input ?? {}) as any)
        return result.products as any
      }),
      find: implement(contract.product.find).handler(async ({ input }) => {
        return svc.findById({ id: input.id }) as any
      }),
      update: implement(contract.product.update).handler(async ({ input }) => {
        return svc.update(input) as any
      }),
      delete: implement(contract.product.delete).handler(async ({ input }) => {
        return svc.delete({ id: input.id }) as any
      }),
    }
  }
}
