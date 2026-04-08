import { Controller } from '@nestjs/common';
import { ClientService } from './client.service';
import { Implement, implement } from '@orpc/nest';
import { contract } from '@repo/contract';
import { UpdateClientDto } from './dto/update-client.dto';
import { CreateClientDto } from './dto/create-client.dto';


@Controller()
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Implement(contract.client)
  client() {
    return {
      create: implement(contract.client.create).handler(async ({ input }) => {
        return this.clientService.create(input as CreateClientDto);
      }),

      list: implement(contract.client.list).handler(async () => {
        return this.clientService.findAll();
      }),

      suggestions: implement(contract.client.suggestions).handler(async ({ input }) => {
        return this.clientService.suggestions(input.companyName);
      }),

      find: implement(contract.client.find).handler(async ({ input }) => {
        return this.clientService.findOne(input.id);
      }),

      update: implement(contract.client.update).handler(async ({ input }) => {
        const { id, ...updateData } = input;
        return this.clientService.update(id, updateData as UpdateClientDto);
      }),

      remove: implement(contract.client.remove).handler(async ({ input }) => {
        return this.clientService.remove(input.id);
      }),
    };
  }
}
