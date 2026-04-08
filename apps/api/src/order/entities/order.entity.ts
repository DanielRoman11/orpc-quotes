import { Quote } from '../../quote/entities/quote.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
	type Relation,
} from 'typeorm';

export enum OrderStatus {
  ongoing = 'En Progreso',
  approved = 'Aprobada',
  rejected = 'Rechazada',
}

@Entity()
export class Order {
  @PrimaryColumn()
  id: string;

  @CreateDateColumn()
  createdAt?: Date;

  @UpdateDateColumn()
  updatedAt?: Date;

  @Column('enum', { enum: OrderStatus })
  status: OrderStatus;

  @Column()
  statusChangeAt: Date;

  @Column()
  paymentTerms: string;

  @Column('decimal')
  totalPrice: number;

  @Column()
  deliveryDate: Date;

  @Column()
  deliveryLocation: string;

  @Column('text', { nullable: true })
  notes?: string;

  @OneToOne(() => Quote, (quote) => quote.order, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    nullable: true,
  })
  @JoinColumn()
  quote: Relation<Quote>;
}
