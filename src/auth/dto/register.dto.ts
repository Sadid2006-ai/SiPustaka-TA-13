import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

// Catatan: decorator paling bawah dievaluasi lebih dulu
export class RegisterDto {
  @MaxLength(255, { message: 'Nama maksimal 255 karakter' })
  @IsString({ message: 'Nama harus berupa teks' })
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  name: string;

  @IsEmail({}, { message: 'Format email tidak valid' })
  @IsNotEmpty({ message: 'Email wajib diisi' })
  email: string;

  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @IsString({ message: 'Password harus berupa teks' })
  @IsNotEmpty({ message: 'Password wajib diisi' })
  password: string;

  @IsString({ message: 'Konfirmasi password harus berupa teks' })
  @IsNotEmpty({ message: 'Konfirmasi password wajib diisi' })
  password_confirmation: string;
}
