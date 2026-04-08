import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Quote } from './quote.entity';
import { Product } from '../../product/entities/product.entity';

@Entity()
export class QuoteItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  quantity: number;

  @Column('decimal', { nullable: true })
  price: string;

  @Column({ default: 'General' })
  category: string;

  @Column('text', { nullable: true })
  annotations?: string;

  @ManyToOne(() => Product, (product) => product.quoteItem, {
    eager: true,
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
  })
  product: Relation<Product>;

  @ManyToOne(() => Quote, (quote) => quote.items, {
    cascade: ['insert', 'update'],
    onDelete: 'CASCADE',
  })
  quote: Relation<Quote>;
}
