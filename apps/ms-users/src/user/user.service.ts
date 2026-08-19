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
import { to } from '@repo/common'

@Injectable()
export class UserService {
  constructor(private readonly drizzle: DrizzleService) {}

  async findOrCreate(input: FindOrCreateRequest): Promise<UserResponse> {
    const existing = await to(
      this.drizzle.db
        .select()
        .from(users)
        .where(or(eq(users.name, input.name), eq(users.email, input.email)))
        .limit(1),
      'Error finding user',
    )

    if (existing[0]) return existing[0]

    const created = await to(
      this.drizzle.db
        .insert(users)
        .values({
          name: input.name,
          email: input.email,
          picture: input.picture ?? null,
        })
        .returning(),
      'Error creating user',
    )
    return created[0]
  }

  async findById(input: FindByIdRequest): Promise<UserResponse> {
    const result = await to(
      this.drizzle.db.select().from(users).where(eq(users.id, input.id)).limit(1),
      'Error finding user',
    )
    if (!result[0]) throw new RpcException({ code: 5, message: 'User not found' })
    return result[0]
  }

  async findAll(input: FindAllRequest): Promise<UserListResponse> {
    const search = input.search?.trim()
    const page = input.page ?? 1
    const limit = input.limit ?? 20

    const where = search
      ? or(like(users.name, `%${search}%`), like(users.email, `%${search}%`))
      : undefined

    const countResult = await to(
      this.drizzle.db
        .select({ count: sql<number>`count(*)` })
        .from(users)
        .where(where),
      'Error counting users',
    )

    const total = Number(countResult[0]?.count ?? 0)

    const result = await to(
      this.drizzle.db
        .select()
        .from(users)
        .where(where)
        .orderBy(asc(users.name))
        .limit(limit)
        .offset((page - 1) * limit),
      'Error finding users',
    )

    const totalPages = Math.ceil(total / limit)
    return {
      users: result,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }
  }

  async updateRole(input: UpdateRoleRequest): Promise<UserResponse> {
    const result = await to(
      this.drizzle.db
        .update(users)
        .set({ role: input.role as 'super_admin' | 'admin' | 'manager' | 'staff' })
        .where(eq(users.id, input.userId))
        .returning(),
      'Error updating user role',
    )
    if (!result[0]) throw new RpcException({ code: 5, message: 'User not found' })
    return result[0]
  }
}

