import { IsInt, IsOptional, Min } from 'class-validator';
import { IsValidDate } from '../../common/is-valid-date.js';
import { ToInt } from '../../common/to-int.js';

export class CreateLoanDto {
  @Min(1, { message: 'Buku wajib dipilih' })
  @IsInt({ message: 'Buku wajib dipilih' })
  @ToInt()
  book_id: number;

  @IsValidDate({
    message: 'Tanggal pinjam wajib diisi dengan tanggal valid (YYYY-MM-DD)',
  })
  tanggal_pinjam: string;

  @IsOptional()
  @IsValidDate({
    message: 'Tanggal kembali harus berupa tanggal valid (YYYY-MM-DD)',
  })
  tanggal_kembali?: string | null;
}
