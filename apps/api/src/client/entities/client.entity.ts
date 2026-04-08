import { Quote } from '../../quote/entities/quote.entity';
import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
	type Relation,
} from 'typeorm';

export enum PersonType {
  NATURAL = 'Natural',
  LEGAL = 'Juridica',
}

@Entity()
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  companyName: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ nullable: true })
  contact?: string;

  @Column({ nullable: true })
  phoneNumber?: string;

  @Column('enum', { enum: PersonType, default: PersonType.LEGAL })
  personType: PersonType;

  @OneToMany(() => Quote, (quote) => quote.client)
  quotes: Relation<Quote[]>;
}
