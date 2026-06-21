import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Client } from './entities/client.entity'
import { FindOperator, ILike, Repository } from 'typeorm'
import { to } from '@/utils/common'
import { ORPCError } from '@orpc/server'
import { type ClientInputs } from '@repo/contract'

@Injectable()
export class ClientService {
  constructor(@InjectRepository(Client) private readonly clientRepo: Repository<Client>) {}
  async create(input: ClientInputs['create']) {
    const [result, resultError] = await to(this.clientRepo.save(input))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error creating client',
        cause: resultError,
      })
    }
    return result
  }

  async findAll() {
    const [result, resultError] = await to(this.clientRepo.find())
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding clients',
        cause: resultError,
      })
    }
    return result
  }

  async findOne(id: number) {
    const [result, resultError] = await to(this.clientRepo.findOne({ where: { id } }))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error finding client',
        cause: resultError,
      })
    }
    return result
  }

  async update(input: ClientInputs['update']) {
    const [existing, existingError] = await to(this.clientRepo.preload({ id: input.id, ...input }))
    if (existingError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error preloading client',
        cause: existingError,
      })
    }
    if (!existing) {
      throw new ORPCError('NOT_FOUND', { message: 'Client not found' })
    }
    const [result, resultError] = await to(this.clientRepo.save(existing))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error updating client',
        cause: resultError,
      })
    }
    return result
  }

  async remove(id: number) {
    const [result, resultError] = await to(this.clientRepo.delete(id))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error deleting client',
        cause: resultError,
      })
    }
    return result
  }

  async suggestions(search: string) {
    const searchPattern: FindOperator<string> = ILike(`%${search.trim()}%`)
    const [result, resultError] = await to(
      this.clientRepo.find({
        where: [{ companyName: searchPattern }, { email: searchPattern }, { taxId: searchPattern }],
        take: 50,
        order: { createdAt: 'DESC' },
      }),
    )
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error searching for client suggestions',
        cause: resultError,
      })
    }
    return result
  }
}
