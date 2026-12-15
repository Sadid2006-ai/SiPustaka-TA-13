import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { existsSync } from 'fs';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join } from 'path';
import { DataSource, Repository } from 'typeorm';
import { Loan } from '../loans/loan.entity.js';
import { Book } from './book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

const COVER_DIR = join(process.cwd(), 'storage', 'covers');

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private readonly books: Repository<Book>,
    private readonly dataSource: DataSource,
  ) {}

  findAll() {
    return this.books.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const book = await this.books.findOneBy({ id });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async create(dto: CreateBookDto, file?: Express.Multer.File) {
    const cover = file ? await this.saveCover(file) : null;
    try {
      return await this.books.save(
        this.books.create({
          judul: dto.judul,
          penulis: dto.penulis,
          penerbit: dto.penerbit,
          tahun_terbit: dto.tahun_terbit,
          stok: dto.stok,
          cover,
        }),
      );
    } catch (err: unknown) {
      await this.removeCover(cover);
      throw err;
    }
  }

  async update(id: number, dto: UpdateBookDto, file?: Express.Multer.File) {
    const book = await this.findOne(id);
    const oldCover = book.cover;
    const newCover = file ? await this.saveCover(file) : undefined;

    if (newCover !== undefined) {
      book.cover = newCover;
    }

    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, v]) => v !== undefined),
    );
    Object.assign(book, changes);

    try {
      const saved = await this.books.save(book);
      if (newCover !== undefined) {
        await this.removeCover(oldCover);
      }
      return saved;
    } catch (err: unknown) {
      if (newCover !== undefined) {
        await this.removeCover(newCover);
      }
      throw err;
    }
  }

  async remove(id: number) {
    const coverToRemove = await this.dataSource.transaction(async (m) => {
      const book = await m.findOne(Book, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!book) throw new NotFoundException('Buku tidak ditemukan');

      const active = await m.count(Loan, {
        where: { book_id: id, status: 'Dipinjam' },
      });
      if (active > 0) {
        throw new ConflictException(
          'Buku tidak dapat dihapus karena masih dipinjam',
        );
      }

      const cover = book.cover;
      await m.remove(book);
      return cover;
    });

    await this.removeCover(coverToRemove);
  }

  async coverFile(id: number) {
    const book = await this.findOne(id);
    if (!book.cover) throw new NotFoundException('Sampul belum tersedia');

    const path = join(COVER_DIR, book.cover);
    if (!existsSync(path))
      throw new NotFoundException('File sampul tidak ditemukan');

    return {
      path,
      type: book.cover.endsWith('.png') ? 'image/png' : 'image/jpeg',
    };
  }

  private async saveCover(file: Express.Multer.File) {
    await mkdir(COVER_DIR, { recursive: true });
    const name = `${randomUUID()}${file.mimetype === 'image/png' ? '.png' : '.jpg'}`;
    await writeFile(join(COVER_DIR, name), file.buffer);
    return name;
  }

  private async removeCover(name: string | null) {
    if (!name) return;
    await unlink(join(COVER_DIR, name)).catch(() => undefined);
  }
}
