import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { eq, or, like, asc, sql } from 'drizzle-orm'
import { DrizzleService } from '../db/drizzle.service'
import { users } from '../db/schema'
import type {
  UpdateRoleRequest,
  FindOrCreateRequest,
  FindByIdRequest,
  FindAllRequest,
  UserResponse,
  UserListResponse,
} from '@repo/protos/user'

async function to<T>(promise: Promise<T>): Promise<[T, null] | [null, Error]> {
  try {
    const r = await promise
    return [r, null]
  } catch (e) {
    return [null, e as Error]
  }
}

@Injectable()
export class UserService {
  constructor(private readonly drizzle: DrizzleService) {}

  async findOrCreate(input: FindOrCreateRequest): Promise<UserResponse> {
    const [existing, findErr] = await to(
      this.drizzle.db
        .select()
        .from(users)
        .where(or(eq(users.name, input.name), eq(users.email, input.email)))
        .limit(1),
    )
    if (findErr) throw new RpcException({ code: 13, message: 'Error finding user' })

    if (existing[0]) return this.toResponse(existing[0])

    const [created, createErr] = await to(
      this.drizzle.db
        .insert(users)
        .values({
          name: input.name,
          email: input.email,
          picture: input.picture ?? null,
        })
        .returning(),
    )
    if (createErr) throw new RpcException({ code: 13, message: 'Error creating user' })
    return this.toResponse(created[0])
  }

  async findById(input: FindByIdRequest): Promise<UserResponse> {
    const [result, err] = await to(
      this.drizzle.db.select().from(users).where(eq(users.id, input.id)).limit(1),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error finding user' })
    if (!result[0]) throw new RpcException({ code: 5, message: 'User not found' })
    return this.toResponse(result[0])
  }

  async findAll(input: FindAllRequest): Promise<UserListResponse> {
    const search = input.search?.trim()
    const page = input.page ?? 1
    const limit = input.limit ?? 20

    const where = search
      ? or(like(users.name, `%${search}%`), like(users.email, `%${search}%`))
      : undefined

    const [countResult, countErr] = await to(
      this.drizzle.db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(where),
    )
    if (countErr) throw new RpcException({ code: 13, message: 'Error counting users' })

    const total = Number(countResult[0]?.count ?? 0)

    const [result, resultErr] = await to(
      this.drizzle.db
        .select()
        .from(users)
        .where(where)
        .orderBy(asc(users.name))
        .limit(limit)
        .offset((page - 1) * limit),
    )
    if (resultErr) throw new RpcException({ code: 13, message: 'Error finding users' })

    const totalPages = Math.ceil(total / limit)
    return {
      users: result.map((u) => this.toResponse(u)),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }
  }

  async updateRole(input: UpdateRoleRequest): Promise<UserResponse> {
    const [result, err] = await to(
      this.drizzle.db
        .update(users)
        .set({ role: input.role })
        .where(eq(users.id, input.userId))
        .returning(),
    )
    if (err) throw new RpcException({ code: 13, message: 'Error updating user role' })
    if (!result[0]) throw new RpcException({ code: 5, message: 'User not found' })
    return this.toResponse(result[0])
  }

  private toResponse(u: {
    id: number
    email: string
    name: string
    picture: string | null
    role: string
  }): UserResponse {
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      picture: u.picture ?? undefined,
      role: u.role,
    }
  }
}
