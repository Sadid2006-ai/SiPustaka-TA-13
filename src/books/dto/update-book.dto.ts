import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { ToInt } from '../../common/to-int.js';

const NotUndefined = () => ValidateIf((_o, value) => value !== undefined);

export class UpdateBookDto {
  @NotUndefined()
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  judul?: string;

  @NotUndefined()
  @MaxLength(255, { message: 'Penulis maksimal 255 karakter' })
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  penulis?: string;

  @NotUndefined()
  @MaxLength(255, { message: 'Penerbit maksimal 255 karakter' })
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  penerbit?: string;

  @NotUndefined()
  @Max(9999, { message: 'Tahun terbit harus 4 digit' })
  @Min(1000, { message: 'Tahun terbit harus 4 digit' })
  @IsInt({ message: 'Tahun terbit wajib diisi dengan angka 4 digit' })
  @ToInt()
  tahun_terbit?: number;

  @NotUndefined()
  @Min(0, { message: 'Stok minimal 0' })
  @IsInt({ message: 'Stok wajib diisi dengan angka' })
  @ToInt()
  stok?: number;
}
