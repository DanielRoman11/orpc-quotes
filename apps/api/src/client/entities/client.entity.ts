import { PersonType, PersonTypeSchema } from '@repo/contract'
import { Quote } from '../../quote/entities/quote.entity'
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm'

@Entity()
export class Client {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  companyName: string

  @Column({ nullable: true })
  email?: string

  @Column({ nullable: true })
  address?: string

  @Column({ nullable: true })
  city?: string

  @Column({ nullable: true })
  contact?: string

  @Column({ nullable: true })
  phoneNumber?: string

  @Column({ nullable: true })
  taxId?: string

  @Column('enum', { enum: PersonTypeSchema.options, default: PersonTypeSchema.enum.company })
  personType: PersonType

  @OneToMany(() => Quote, (quote) => quote.client)
  quotes: Relation<Quote[]>

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @DeleteDateColumn()
  deletedAt: Date
}
