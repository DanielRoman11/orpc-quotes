import type { RoleEntity } from '@repo/contract'
import { Attachment } from '@/quote/entities/attachment.entity'
import { Quote } from '@/quote/entities/quote.entity'
import { Column, Entity, OneToMany, PrimaryGeneratedColumn, Relation } from 'typeorm'

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ unique: true })
  email: string

  @Column()
  name: string

  @Column({ nullable: true })
  picture: string

  @Column({ type: 'varchar', default: 'staff' })
  role: RoleEntity

  @OneToMany(() => Quote, (quote) => quote.author, {
    eager: false,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  quotes: Relation<Quote[]>

  @OneToMany(() => Quote, (quote) => quote.approvedBy)
  approvedQuotes: Relation<Quote[]>

  @OneToMany(() => Attachment, (attachment) => attachment.user, {
    eager: false,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  attachments: Relation<Attachment[]>
}
