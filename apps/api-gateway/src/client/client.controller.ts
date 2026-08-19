import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { GrpcService } from '../grpc/grpc.service'
import { lastValueFrom } from 'rxjs'
import type {
  CreateClientRequest,
  UpdateClientRequest,
  FindAllClientsRequest,
} from '@repo/protos/client'

@Controller('client')
export class ClientMsController {
  constructor(private readonly grpc: GrpcService) {}

  @Post()
  create(@Body() body: CreateClientRequest) {
    return lastValueFrom(this.grpc.clients.create(body))
  }

  @Get()
  findAll(@Query() query: FindAllClientsRequest) {
    return lastValueFrom(this.grpc.clients.findAll(query))
  }

  @Get('suggestions/:companyName')
  suggestions(@Param('companyName') companyName: string) {
    return lastValueFrom(this.grpc.clients.suggestions({ companyName }))
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return lastValueFrom(this.grpc.clients.findById({ id: Number(id) }))
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Omit<UpdateClientRequest, 'id'>) {
    return lastValueFrom(this.grpc.clients.update({ ...body, id: Number(id) }))
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return lastValueFrom(this.grpc.clients.delete({ id: Number(id) }))
  }
}
