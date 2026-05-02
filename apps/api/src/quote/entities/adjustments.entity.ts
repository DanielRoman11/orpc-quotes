import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Relation,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm'
import { Quote } from './quote.entity'
import { CalculationTypeSchema, type CalculationType } from '@repo/contract'

@Entity()
export class Adjustments {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  name: string

  @Column()
  type: string

  @Column({
    type: 'enum',
    enum: CalculationTypeSchema.options,
  })
  calculationType: CalculationType

  @Column('decimal')
  value: number

  @Column('decimal', { nullable: true })
  amount: number

  @Column()
  order: number

  @Column({ nullable: true })
  description?: string

  @ManyToOne(() => Quote, (quote) => quote.adjustments, {
    onDelete: 'CASCADE',
  })
  quote: Relation<Quote>

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @DeleteDateColumn()
  deletedAt: Date
}
