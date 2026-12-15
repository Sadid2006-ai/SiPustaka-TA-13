import { IsIn, IsOptional, ValidateIf } from 'class-validator';
import { IsValidDate } from '../../common/is-valid-date.js';

export class UpdateLoanDto {
  @ValidateIf((_o, value) => value !== undefined)
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus Dipinjam atau Dikembalikan',
  })
  status?: string;

  @IsOptional()
  @IsValidDate({
    message: 'Tanggal kembali harus berupa tanggal valid (YYYY-MM-DD)',
  })
  tanggal_kembali?: string | null;
}
