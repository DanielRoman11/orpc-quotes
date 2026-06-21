import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository, Like } from 'typeorm'
import { User } from './entities/user.entity'
import { to } from '@/utils/common'
import { ORPCError } from '@orpc/server'
import type { UserInputs } from '@repo/contract'

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findOrCreateUser(name: string, email?: string, picture?: string): Promise<User> {
    if (!email) {
      throw new Error('Email is required to find or create user')
    }

    const [user, userError] = await to(
      this.userRepository.findOne({ where: [{ name }, { email }] }),
    )

    if (userError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding user',
        cause: userError,
      })
    }

    if (!user) {
      const user = this.userRepository.create({
        name,
        email,
        picture,
      })
      const [newUser, newUserError] = await to(this.userRepository.save(user))

      if (newUserError) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', {
          message: 'Error creating user',
          cause: newUserError,
        })
      }

      return newUser
    }

    return user
  }

  async findOne(id: number) {
    const [user, userError] = await to(this.userRepository.findOne({ where: { id } }))

    if (userError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding user',
        cause: userError,
      })
    }

    if (!user) {
      throw new ORPCError('NOT_FOUND', { message: 'User not found' })
    }

    return user
  }

  async findByName(name: string): Promise<User | null> {
    const [user, userError] = await to(this.userRepository.findOne({ where: { name } }))

    if (userError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding user',
        cause: userError,
      })
    }

    return user
  }

  async findByEmail(email: string): Promise<User | null> {
    const [user, userError] = await to(this.userRepository.findOne({ where: { email } }))

    if (userError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding user',
        cause: userError,
      })
    }

    return user
  }

  async updateRole(input: UserInputs['updateRole']) {
    const [existing, existingError] = await to(this.userRepository.preload({
      id: input.userId,
      role: input.role,
    }))

    if (existingError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error preloading user',
        cause: existingError,
      })
    }

    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: 'User not found' })
    }

    const [result, resultError] = await to(this.userRepository.save(existing))

    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error updating user role',
        cause: resultError,
      })
    }

    return result
  }

  async findAll(search?: string): Promise<User[]> {
    if (search) {
      const [users, usersError] = await to(
        this.userRepository.find({
          where: [{ name: Like(`%${search}%`) }, { email: Like(`%${search}%`) }],
          order: { name: 'ASC' },
        }),
      )

      if (usersError) {
        throw new ORPCError('INTERNAL_SERVER_ERROR', {
          message: 'Error finding users',
          cause: usersError,
        })
      }

      return users
    }

    const [users, usersError] = await to(this.userRepository.find({ order: { name: 'ASC' } }))

    if (usersError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding users',
        cause: usersError,
      })
    }

    return users
  }
}
