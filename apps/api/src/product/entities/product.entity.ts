import { QuoteItem } from '../../quote/entities/quoteItem.entity';
import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
	type Relation,
} from 'typeorm';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  description: string;

  @Column()
  unit: string;

  @OneToMany(() => QuoteItem, (quoteI) => quoteI.product)
  quoteItem: Relation<QuoteItem[]>;
}
