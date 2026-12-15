import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity.js';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  judul: string;

  @Column()
  penulis: string;

  @Column()
  penerbit: string;

  @Column()
  tahun_terbit: number;

  @Column()
  stok: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover: string | null;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans: Relation<Loan[]>;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
