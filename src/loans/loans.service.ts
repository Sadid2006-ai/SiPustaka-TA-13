import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Book } from '../books/book.entity.js';
import { validationError } from '../common/validation-error.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';
import { Loan } from './loan.entity.js';

function todayLocal() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private readonly loans: Repository<Loan>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(userId: number) {
    return this.loans.find({
      where: { user_id: userId },
      relations: { book: true },
      order: { id: 'DESC' },
    });
  }

  findOne(id: number, userId: number) {
    return this.findOwned(id, userId, 'mengakses');
  }

  create(userId: number, dto: CreateLoanDto) {
    if (dto.tanggal_kembali && dto.tanggal_kembali < dto.tanggal_pinjam) {
      throw validationError({
        tanggal_kembali: ['Tanggal kembali tidak boleh sebelum tanggal pinjam'],
      });
    }

    return this.dataSource.transaction(async (m) => {
      const book = await m.findOne(Book, {
        where: { id: dto.book_id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!book) throw new NotFoundException('Buku tidak ditemukan');
      if (book.stok < 1)
        throw validationError({ book_id: ['Stok buku habis'] });

      const dobel = await m.findOneBy(Loan, {
        book_id: book.id,
        user_id: userId,
        status: 'Dipinjam',
      });
      if (dobel) throw new ConflictException('Anda masih meminjam buku ini');

      book.stok -= 1;
      await m.save(book);

      const saved = await m.save(
        m.create(Loan, {
          book_id: book.id,
          user_id: userId,
          tanggal_pinjam: dto.tanggal_pinjam,
          tanggal_kembali: dto.tanggal_kembali ?? null,
          status: 'Dipinjam',
        }),
      );
      return m.findOneOrFail(Loan, {
        where: { id: saved.id },
        relations: { book: true },
      });
    });
  }

  update(id: number, userId: number, dto: UpdateLoanDto) {
    return this.dataSource.transaction(async (m) => {
      const loan = await m.findOne(Loan, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      this.assertOwner(loan, userId, 'mengubah');

      const nextStatus = dto.status ?? loan.status;
      if (loan.status === 'Dikembalikan' && nextStatus === 'Dipinjam') {
        throw new ConflictException(
          'Peminjaman yang sudah dikembalikan tidak dapat dibuka lagi',
        );
      }

      if (dto.tanggal_kembali && dto.tanggal_kembali < loan.tanggal_pinjam) {
        throw validationError({
          tanggal_kembali: [
            'Tanggal kembali tidak boleh sebelum tanggal pinjam',
          ],
        });
      }

      const book = await m.findOneOrFail(Book, {
        where: { id: loan.book_id },
        lock: { mode: 'pessimistic_write' },
      });

      if (loan.status === 'Dipinjam' && nextStatus === 'Dikembalikan') {
        book.stok += 1;
        await m.save(book);
        loan.tanggal_kembali = dto.tanggal_kembali ?? todayLocal();
      } else if (dto.tanggal_kembali !== undefined) {
        loan.tanggal_kembali = dto.tanggal_kembali;
      }

      loan.status = nextStatus;
      loan.book = book;
      return m.save(loan);
    });
  }

  remove(id: number, userId: number) {
    return this.dataSource.transaction(async (m) => {
      const loan = await m.findOne(Loan, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      this.assertOwner(loan, userId, 'menghapus');

      if (loan.status === 'Dipinjam') {
        const book = await m.findOneOrFail(Book, {
          where: { id: loan.book_id },
          lock: { mode: 'pessimistic_write' },
        });
        book.stok += 1; // stok kembali bila masih dipinjam
        await m.save(book);
      }
      await m.remove(loan);
    });
  }

  private async findOwned(id: number, userId: number, aksi: string) {
    const loan = await this.loans.findOne({
      where: { id },
      relations: { book: true },
    });
    this.assertOwner(loan, userId, aksi);
    return loan;
  }

  private assertOwner(
    loan: Loan | null,
    userId: number,
    aksi: string,
  ): asserts loan is Loan {
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    if (loan.user_id !== userId) {
      throw new ForbiddenException(`Anda tidak berhak ${aksi} peminjaman ini`);
    }
  }
}
