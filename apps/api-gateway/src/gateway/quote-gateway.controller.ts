import { Controller, Inject } from '@nestjs/common'
import { ClientGrpc } from '@nestjs/microservices'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { lastValueFrom } from 'rxjs'

const ENUM_UPCASE = {
  priority: true as const,
  status: true as const,
  calculationType: true as const,
} as const

function toGrpcInput(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(input)) {
    if (key === 'items' && Array.isArray(value)) {
      out.items = value.map((item: Record<string, unknown>) => toGrpcInput(item))
    } else if (key === 'adjustments' && Array.isArray(value)) {
      out.adjustments = value.map((adj) => toGrpcInput(adj))
    } else if (key in ENUM_UPCASE && typeof value === 'string') {
      out[key] = value.toUpperCase()
    } else {
      out[key] = value
    }
  }
  return out
}

interface QuotesGrpcService {
  findAll(input: Record<string, unknown>): never
  findById(input: Record<string, unknown>): never
  create(input: Record<string, unknown>): never
  update(input: Record<string, unknown>): never
  delete(input: Record<string, unknown>): never
  updateItemPrice(input: Record<string, unknown>): never
  getItemsWithoutPrice(input: Record<string, unknown>): never
  createAttachment(input: Record<string, unknown>): never
  createManualAttachment(input: Record<string, unknown>): never
}

@Controller()
export class QuoteGatewayController {
  constructor(
    @Inject('QUOTES_GRPC_CLIENT') private quoteGrpc: ClientGrpc,
  ) {}

  private quoteSvc(): QuotesGrpcService {
    return this.quoteGrpc.getService('QuoteService')
  }

  @Implement(contract.quote)
  quote() {
    const quoteSvc = this.quoteSvc()
    return {
      list: implement(contract.quote.list).handler(async ({ input }) => {
        const result = (await lastValueFrom(
          quoteSvc.findAll(input),
        )) as unknown as {
          quotes: never[]
          pagination?: {
            total: number
            page: number
            limit: number
            totalPages: number
            hasNext: boolean
            hasPrev: boolean
          }
        }
        return {
          data: result.quotes ?? [],
          total: result.pagination?.total ?? 0,
          page: result.pagination?.page ?? 1,
          limit: result.pagination?.limit ?? 10,
          totalPages: result.pagination?.totalPages ?? 0,
          hasNext: result.pagination?.hasNext ?? false,
          hasPrev: result.pagination?.hasPrev ?? false,
        } as never
      }),
      find: implement(contract.quote.find).handler(async ({ input }) => {
        return (await lastValueFrom(quoteSvc.findById({ id: input.id }))) as never
      }),
      create: implement(contract.quote.create).handler(async ({ input }) => {
        const grpcInput = toGrpcInput({ ...input, client: input.client })
        return (await lastValueFrom(quoteSvc.create(grpcInput))) as never
      }),
      update: implement(contract.quote.update).handler(async ({ input }) => {
        const grpcInput: Record<string, unknown> = { id: input.id }
        if (input.client !== undefined) grpcInput.client = input.client
        const fields: (keyof typeof input)[] = [
          'expireDate', 'deliveryDate', 'annotations', 'observations',
          'paymentType', 'deliverySite', 'priority', 'currency',
          'status', 'approvedBy', 'approvedAt',
        ]
        for (const field of fields) {
          if (input[field] !== undefined) grpcInput[field] = input[field]
        }
        return (await lastValueFrom(quoteSvc.update(toGrpcInput(grpcInput)))) as never
      }),
      remove: implement(contract.quote.remove).handler(async ({ input }) => {
        await lastValueFrom(quoteSvc.delete({ id: input.id }))
        return {} as never
      }),
      updateItemPrice: implement(contract.quote.updateItemPrice).handler(
        async ({ input }) => {
          return (await lastValueFrom(
            quoteSvc.updateItemPrice({
              quoteId: input.id,
              itemId: input.itemId,
              price: input.price,
            }),
          )) as never
        },
      ),
      getItemsWithoutPrice: implement(
        contract.quote.getItemsWithoutPrice,
      ).handler(async ({ input }) => {
        return (await lastValueFrom(
          quoteSvc.getItemsWithoutPrice({ quoteId: input.id }),
        )) as never
      }),
      uploadAttachment: implement(contract.quote.uploadAttachment).handler(
        async ({ input }) => {
          return (await lastValueFrom(
            quoteSvc.createAttachment(input as never),
          )) as never
        },
      ),
      manualLinkAttachment: implement(
        contract.quote.manualLinkAttachment,
      ).handler(async ({ input }) => {
        return (await lastValueFrom(
          quoteSvc.createManualAttachment(input as never),
        )) as never
      }),
    }
  }
}
