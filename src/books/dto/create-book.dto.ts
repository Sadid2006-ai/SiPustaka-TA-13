import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ToInt } from '../../common/to-int.js';

export class CreateBookDto {
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  judul: string;

  @MaxLength(255, { message: 'Penulis maksimal 255 karakter' })
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  penulis: string;

  @MaxLength(255, { message: 'Penerbit maksimal 255 karakter' })
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  penerbit: string;

  @Max(9999, { message: 'Tahun terbit harus 4 digit' })
  @Min(1000, { message: 'Tahun terbit harus 4 digit' })
  @IsInt({ message: 'Tahun terbit wajib diisi dengan angka 4 digit' })
  @ToInt()
  tahun_terbit: number;

  @Min(0, { message: 'Stok minimal 0' })
  @IsInt({ message: 'Stok wajib diisi dengan angka' })
  @ToInt()
  stok: number;
}
