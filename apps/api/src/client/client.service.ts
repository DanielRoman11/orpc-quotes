import { Injectable } from '@nestjs/common'
import { CreateClientDto } from './dto/create-client.dto'
import { UpdateClientDto } from './dto/update-client.dto'
import { InjectRepository } from '@nestjs/typeorm'
import { Client } from './entities/client.entity'
import { ILike, Repository } from 'typeorm'
import { to } from '@/utils/common'
import { ORPCError } from '@orpc/server'

@Injectable()
export class ClientService {
  constructor(@InjectRepository(Client) private readonly clientRepo: Repository<Client>) {}
  async create(createClientDto: CreateClientDto) {
    const [result, resultError] = await to(this.clientRepo.save(createClientDto))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al crear el cliente',
        cause: resultError,
      })
    }
    return result
  }

  async findAll() {
    const [result, resultError] = await to(this.clientRepo.find())
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al buscar los clientes',
        cause: resultError,
      })
    }
    return result
  }

  async findOne(id: number) {
    const [result, resultError] = await to(this.clientRepo.findOne({ where: { id } }))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al buscar el cliente',
        cause: resultError,
      })
    }
    return result
  }

  async update(id: number, updateClientDto: UpdateClientDto) {
    const [result, resultError] = await to(this.clientRepo.update(id, updateClientDto))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al actualizar el cliente',
        cause: resultError,
      })
    }
    return result
  }

  async remove(id: number) {
    const [result, resultError] = await to(this.clientRepo.delete(id))
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al eliminar el cliente',
        cause: resultError,
      })
    }
    return result
  }

  async suggestions(companyName: string) {
    const [result, resultError] = await to(
      this.clientRepo.find({
        where: { companyName: ILike(`%${companyName}%`) },
        take: 10,
      }),
    )
    if (resultError) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: 'Error al buscar sugerencias de clientes',
        cause: resultError,
      })
    }
    return result
  }
}
