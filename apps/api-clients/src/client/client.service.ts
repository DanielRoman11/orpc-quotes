import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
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

async function to<T>(promise: Promise<T>): Promise<[T, null] | [null, Error]> {
  try {
    const r = await promise
    return [r, null]
  } catch (e) {
    return [null, e as Error]
  }
}

@Injectable()
export class ClientService {
  constructor(private readonly drizzle: DrizzleService) {}

  async create(input: CreateClientRequest): Promise<ClientResponse> {
    const [result, err] = await to(
      this.drizzle.db
        .insert(clients)
        .values({
          companyName: input.companyName,
          email: input.email ?? null,
          address: input.address ?? null,
          city: input.city ?? null,
          contact: input.contact ?? null,
          phoneNumber: input.phoneNumber ?? null,
          taxId: input.taxId ?? null,
          personType: input.personType ?? 'company',
        })
        .returning(),
    )
    if (err) throw new RpcException({ code: 13, message: err.message })
    return this.toResponse(result[0])
  }

  async findAll(_input: FindAllClientsRequest): Promise<ClientListResponse> {
    const [result, err] = await to(this.drizzle.db.select().from(clients))
    if (err) throw new RpcException({ code: 13, message: 'Error finding clients' })
    const total = result.length
    const totalPages = Math.ceil(total / 50)
    return {
      clients: result.map((c) => this.toResponse(c)),
      pagination: { page: 1, limit: total, total, totalPages, hasNext: false, hasPrev: false },
    }
  }

  async findById(input: FindByIdRequest): Promise<ClientResponse> {
    const [result, err] = await to(
      this.drizzle.db.select().from(clients).where(eq(clients.id, input.id)).limit(1),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error finding client' })
    if (!result[0]) throw new RpcException({ code: 5, message: 'Client not found' })
    return this.toResponse(result[0])
  }

  async update(input: UpdateClientRequest): Promise<ClientResponse> {
    const [existing, existingErr] = await to(
      this.drizzle.db.select().from(clients).where(eq(clients.id, input.id)).limit(1),
    )
    if (existingErr) throw new RpcException({ code: 13, message: 'Error preloading client' })
    if (!existing[0]) throw new RpcException({ code: 5, message: 'Client not found' })
    const [result, err] = await to(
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
    )
    if (err) throw new RpcException({ code: 13, message: 'Error updating client' })
    return this.toResponse(result[0])
  }

  async remove(input: DeleteRequest): Promise<void> {
    const [_, err] = await to(this.drizzle.db.delete(clients).where(eq(clients.id, input.id)))
    if (err) throw new RpcException({ code: 13, message: 'Error deleting client' })
  }

  async suggestions(input: SuggestionsRequest): Promise<ClientListResponse> {
    const q = input.companyName.trim()
    const [result, err] = await to(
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
    )
    if (err) throw new RpcException({ code: 13, message: 'Error searching for client suggestions' })
    const total = result.length
    const totalPages = Math.ceil(total / 50)
    return {
      clients: result.map((c) => this.toResponse(c)),
      pagination: { page: 1, limit: total, total, totalPages, hasNext: false, hasPrev: false },
    }
  }

  private toResponse(c: {
    id: number
    companyName: string
    email: string | null
    address: string | null
    city: string | null
    contact: string | null
    phoneNumber: string | null
    taxId: string | null
    personType: string
  }): ClientResponse {
    return {
      id: c.id,
      companyName: c.companyName,
      email: c.email ?? undefined,
      address: c.address ?? undefined,
      city: c.city ?? undefined,
      contact: c.contact ?? undefined,
      phoneNumber: c.phoneNumber ?? undefined,
      taxId: c.taxId ?? undefined,
      personType: c.personType ?? undefined,
    }
  }
}
