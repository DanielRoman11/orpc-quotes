import { QuoteItem } from '../../quote/entities/quoteItem.entity'
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm'

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number

  @CreateDateColumn()
  createdAt: Date

  @Column('text')
  description: string

  @Column()
  unit: string

  @OneToMany(() => QuoteItem, (quoteI) => quoteI.product, {
    eager: false,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  quoteItem: Relation<QuoteItem[]>
}
