import { User } from '@/user/entities/user.entity'
import { Quote } from './quote.entity'
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import type { Relation } from 'typeorm'
import { AttachmentType, AttachmentTypeSchema } from '@repo/contract'

@Entity()
export class Attachment {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column('enum', { enum: [AttachmentTypeSchema.enum.upload, AttachmentTypeSchema.enum.link] })
  type: AttachmentType

  @Column()
  category: string

  @Column()
  link: string

  @Column()
  name: string

  @Column('jsonb', { default: {} })
  metadata: Record<string, unknown>

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @DeleteDateColumn()
  deletedAt?: Date

  @ManyToOne(() => User, (user) => user.attachments, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
    nullable: false,
    eager: false,
  })
  user: Relation<User>

  @ManyToOne(() => Quote, (quote) => quote.attachments, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
    nullable: false,
  })
  quote: Relation<Quote>
}
