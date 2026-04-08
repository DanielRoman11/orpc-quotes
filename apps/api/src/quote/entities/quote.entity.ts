import { Order } from '../../order/entities/order.entity';
import { Client } from '../../client/entities/client.entity';
import { User } from '../../user/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { QuoteItem } from './quoteItem.entity';

export enum Currency {
  peso = 'COP',
  dolar = 'USD',
  euro = 'EUR',
}

export enum QuoteStatus {
  ongoing = 'En Progreso',
  approved = 'Aprobada',
}

export enum ApprovedBy {
  technicalManagement = 'JOSE GUILLERMO MORA PINILLA',
  generalManagement = 'CLAUDIA MILENA ROMÁN HENAO',
}

export enum Priority {
  high = 'Alta',
  normal = 'Normal',
  low = 'Baja',
}

@Entity()
export class Quote {
  @PrimaryColumn()
  id: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column()
  expireDate: Date;

  @Column({ nullable: true })
  deliveryDate: Date;

  @ManyToOne(() => User, (user) => user.quotes, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
  })
  author: Relation<User>;

  @Column('text', { nullable: true })
  annotations: string;

  @Column('decimal')
  totalPrice: number;

  @Column('enum', { enum: Priority })
  priority: Priority;

  @Column('enum', { enum: Currency })
  currency: Currency;

  @Column('enum', { enum: QuoteStatus })
  status: QuoteStatus;

  @Column('enum', { enum: ApprovedBy, nullable: true })
  approvedBy: ApprovedBy;

  @OneToMany(() => QuoteItem, (quoteItem) => quoteItem.quote, {
    cascade: ['insert', 'update', 'remove'],
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  items: Relation<QuoteItem[]>;

  @ManyToOne(() => Client, (client) => client.quotes, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
  })
  client: Relation<Client>;

  @OneToOne(() => Order, (order) => order.quote, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
  })
  order: Relation<Order>;
}
