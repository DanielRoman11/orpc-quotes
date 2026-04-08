import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { formatDateString } from '../utils/common';
import { QuoteService } from '../quote/quote.service';

@Injectable()
export class OrderService {
  private today = formatDateString(new Date());
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    private quoteService: QuoteService,
  ) {}

  async create(dto: CreateOrderDto) {
    const quote = await this.quoteService.findOne(dto.quoteId);

    const statusChangeAt =
      dto && dto.statusChangeAt !== undefined ? dto.statusChangeAt : this.today;

    return await this.orderRepo.save({
      ...dto,
      statusChangeAt,
      totalPrice: Number(dto.totalPrice),
      quote: { id: quote.id },
    });
  }

  async findAll() {
    return await this.orderRepo.find({
      loadRelationIds: true,
    });
  }

  async findOne(id: string) {
    const order = await this.orderRepo.findOneBy({ id });
    if (!order) throw new NotFoundException('No se encontró la orden');
    return order;
  }

  async update(id: string, dto: UpdateOrderDto) {
    const order = await this.findOne(id);
    return await this.orderRepo.save({
      ...order,
      ...dto,
      totalPrice: dto.totalPrice ? Number(dto.totalPrice) : order?.totalPrice,
    });
  }

  async remove(id: string) {
    return await this.orderRepo.delete(id);
  }
}
