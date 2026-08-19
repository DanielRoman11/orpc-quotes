import { Injectable, Logger } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { status } from '@grpc/grpc-js'
import { eq, or, like, desc } from 'drizzle-orm'
import { DrizzleService } from '../db/drizzle.service'
import { clients } from '../db/schema'
import type {
  CreateClientRequest,
  UpdateClientRequest,
  FindAllClientsRequest,
  FindByIdRequest,
  DeleteRequest,
  SuggestionsRequest,
  ClientResponse,
  ClientListResponse,
} from '@repo/protos/client'
import { to, paginate } from '@repo/common'

@Injectable()
export class ClientService {
  private readonly logger = new Logger(ClientService.name)
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: CreateClientRequest): Promise<ClientResponse> {
    const rows = await to(
      this.drizzle.db
        .insert(clients)
        .values({
          companyName: input.companyName,
          email: input.email,
          address: input.address,
          city: input.city,
          contact: input.contact,
          phoneNumber: input.phoneNumber,
          taxId: input.taxId,
          personType: input.personType,
        })
        .returning(),
      'Failed to create client',
    )
    return rows[0]
  }

  async findAll(input: FindAllClientsRequest): Promise<ClientListResponse> {
    const search = input.search?.trim()
    const where = search ? like(clients.companyName, `%${search}%`) : undefined

    const result = await to(
      this.drizzle.db.select().from(clients).where(where).orderBy(desc(clients.createdAt)),
      'Failed to find clients',
    )

    const { data, pagination } = paginate(input, result)
    return { pagination, clients: data }
  }

  async findById(input: FindByIdRequest): Promise<ClientResponse> {
    const rows = await to(
      this.drizzle.db.select().from(clients).where(eq(clients.id, input.id)).limit(1),
      'Failed to find client',
    )
    if (!rows[0])
      throw new RpcException({
        code: status.NOT_FOUND,
        message: `Client with id ${input.id} was not found`,
      })
    return rows[0]
  }

  async update(input: UpdateClientRequest): Promise<ClientResponse> {
    const existing = await to(
      this.drizzle.db.select().from(clients).where(eq(clients.id, input.id)).limit(1),
      'Failed to preload client',
    )
    if (!existing[0])
      throw new RpcException({
        code: status.NOT_FOUND,
        message: `Client with id ${input.id} was not found`,
      })
    const updated = await to(
      this.drizzle.db
        .update(clients)
        .set({
          companyName: input.companyName,
          email: input.email ?? null,
          address: input.address ?? null,
          city: input.city ?? null,
          contact: input.contact ?? null,
          phoneNumber: input.phoneNumber ?? null,
          taxId: input.taxId ?? null,
          personType: input.personType,
        })
        .where(eq(clients.id, input.id))
        .returning(),
      'Failed to update client',
    )
    return updated[0]
  }

  async remove(input: DeleteRequest): Promise<void> {
    await to(
      this.drizzle.db.delete(clients).where(eq(clients.id, input.id)),
      'Failed to delete client',
    )
  }

  async suggestions(input: SuggestionsRequest): Promise<ClientListResponse> {
    const q = input.companyName.trim()
    if (!q)
      throw new RpcException({
        code: status.INVALID_ARGUMENT,
        message: 'Company name is required for suggestions',
      })
    const result = await to(
      this.drizzle.db
        .select()
        .from(clients)
        .where(
          or(
            like(clients.companyName, `%${q}%`),
            like(clients.email, `%${q}%`),
            like(clients.taxId, `%${q}%`),
          ),
        )
        .orderBy(desc(clients.createdAt))
        .limit(50),
      'Failed to search for client suggestions',
    )
    const total = result.length
    const totalPages = Math.ceil(total / 50)
    return {
      clients: result,
      pagination: { page: 1, limit: total, total, totalPages, hasNext: false, hasPrev: false },
    }
  }
}
