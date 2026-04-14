import { Client } from '../../client/entities/client.entity'
import { User } from '../../user/entities/user.entity'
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
} from 'typeorm'
import { QuoteItem } from './quoteItem.entity'
import { Attachment } from './attachment.entity'
import {
  ApprovedBy,
  ApprovedBySchema,
  Currency,
  CurrencySchema,
  Priority,
  PrioritySchema,
  QuoteStatus,
  QuoteStatusSchema,
} from '@repo/contract'

@Entity()
export class Quote {
  @PrimaryColumn()
  id: string

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @Column()
  expireDate: Date

  @Column({ nullable: true })
  deliveryDate: Date

  @ManyToOne(() => User, (user) => user.quotes, {
    cascade: ['insert', 'update'],
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    nullable: true,
    eager: false,
  })
  author: Relation<User>

  @Column('text', { nullable: true })
  annotations: string

  @Column('decimal')
  totalPrice: number

  @Column('enum', {
    enum: [PrioritySchema.options],
  })
  priority: Priority

  @Column('enum', {
    enum: [CurrencySchema.options],
  })
  currency: Currency

  @Column('enum', {
    enum: [QuoteStatusSchema.options],
  })
  status: QuoteStatus

  @ManyToOne(() => User, {
    nullable: true,
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
    eager: false,
  })
  approvedBy: Relation<User>

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date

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
}
