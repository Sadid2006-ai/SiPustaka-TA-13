import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { LoginDto } from '../auth/dto/login.dto.js';
import { UpdateBookDto } from '../books/dto/update-book.dto.js';
import { CreateLoanDto } from '../loans/dto/create-loan.dto.js';
import { UpdateLoanDto } from '../loans/dto/update-loan.dto.js';
import { isCalendarDate } from './is-valid-date.js';

describe('DTO & Helper Validation', () => {
  it('ToInt mengubah string kosong ke undefined, spasi ke undefined, dan non-angka ke NaN', async () => {
    const empty = plainToInstance(UpdateBookDto, {
      stok: '',
      tahun_terbit: '   ',
    });
    expect(empty.stok).toBeUndefined();
    expect(empty.tahun_terbit).toBeUndefined();
    expect(await validate(empty)).toHaveLength(0);

    const invalid = plainToInstance(UpdateBookDto, {
      stok: false,
      tahun_terbit: 'abc',
    });
    const errors = await validate(invalid);
    expect(errors.map((e) => e.property)).toEqual(['tahun_terbit', 'stok']);
  });

  it('UpdateBookDto menolak nilai null (tidak lolos ke DB)', async () => {
    const dto = plainToInstance(UpdateBookDto, { judul: null, stok: null });
    const errors = await validate(dto);
    expect(errors.map((e) => e.property)).toEqual(['judul', 'stok']);
  });

  it('LoginDto menolak password non-string', async () => {
    const dto = plainToInstance(LoginDto, {
      email: 'user@example.com',
      password: 123456,
    });
    const errors = await validate(dto);
    expect(errors.map((e) => e.property)).toEqual(['password']);
  });

  it('isCalendarDate menolak tanggal kalender invalid', () => {
    expect(isCalendarDate('2024-02-29')).toBe(true);
    expect(isCalendarDate('2026-02-29')).toBe(false);
    expect(isCalendarDate('2026-99-99')).toBe(false);
    expect(isCalendarDate('0000-00-00')).toBe(false);
  });

  it('CreateLoanDto dan UpdateLoanDto memvalidasi tanggal dan status', async () => {
    const badLoan = plainToInstance(CreateLoanDto, {
      book_id: 0,
      tanggal_pinjam: '2026-02-30',
    });
    const loanErrors = await validate(badLoan);
    expect(loanErrors.map((e) => e.property)).toEqual([
      'book_id',
      'tanggal_pinjam',
    ]);

    const partialUpdate = plainToInstance(UpdateLoanDto, {
      tanggal_kembali: '2026-12-20',
    });
    expect(await validate(partialUpdate)).toHaveLength(0);
  });
});
