import { Module } from '@nestjs/common'
import { ClientCrudController } from './client-crud.controller'
import { ClientSuggestionsController } from './client-suggestions.controller'
import { ClientService } from './client.service'

@Module({
  controllers: [ClientCrudController, ClientSuggestionsController],
  providers: [ClientService],
})
export class ClientModule {}
