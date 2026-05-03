import { Client } from '../../client/entities/client.entity'
import { User } from '../../user/entities/user.entity'
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm'
import { QuoteItem } from './quoteItem.entity'
import { Attachment } from './attachment.entity'
import {
  Currency,
  CurrencySchema,
  QuotePriority,
  QuotePrioritySchema,
  QuoteStatus,
  QuoteStatusSchema,
} from '@repo/contract'
import { Adjustments } from './adjustments.entity'

@Entity()
export class Quote {
  @PrimaryColumn()
  id: string

  @Column({ nullable: true })
  expireDate: Date

  @Column({ nullable: true })
  deliveryDate: Date

  @Column('text', { nullable: true })
  annotations?: string

  @Column({ type: 'text', nullable: true })
  observations?: string

  @Column({ nullable: true })
  paymentType?: string

  @Column({ nullable: true })
  deliverySite?: string

  @Column('decimal')
  totalPrice: number

  @Column('enum', {
    enum: QuotePrioritySchema.options,
  })
  priority: QuotePriority

  @Column('enum', {
    enum: CurrencySchema.options,
  })
  currency: Currency

  @Column('enum', {
    enum: QuoteStatusSchema.options,
  })
  status: QuoteStatus

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @ManyToOne(() => User, {
    nullable: true,
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    eager: false,
  })
  approvedBy: Relation<User>

  @OneToMany(() => QuoteItem, (quoteItem) => quoteItem.quote, {
    cascade: ['insert', 'update', 'remove'],
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
    eager: false,
  })
  items: Relation<QuoteItem[]>

  @OneToMany(() => Attachment, (attachment) => attachment.quote, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
    eager: false,
  })
  attachments: Relation<Attachment[]>

  @ManyToOne(() => Client, (client) => client.quotes, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
    eager: false,
  })
  client: Relation<Client>

  @OneToMany(() => Adjustments, (adjustments) => adjustments.quote, {
    cascade: ['update', 'insert', 'remove'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
    eager: false,
  })
  adjustments: Relation<Adjustments[]>

  @ManyToOne(() => User, (user) => user.quotes, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
    eager: false,
  })
  author: Relation<User>
}
