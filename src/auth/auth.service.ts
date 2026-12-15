import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { validationError } from '../common/validation-error.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { TokenBlacklistService } from './token-blacklist.service.js';
import { User } from './user.entity.js';

// Dipakai agar waktu respons login tetap konsisten ketika email tidak ditemukan
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dummy-timing-guard', 10);

function isDuplicateKeyError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) return false;
  const e = err as { code?: string; driverError?: { code?: string } };
  return e.code === 'ER_DUP_ENTRY' || e.driverError?.code === 'ER_DUP_ENTRY';
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  private publicUser(u: User) {
    return { id: u.id, name: u.name, email: u.email };
  }

  private token(u: User) {
    return this.jwt.signAsync({ sub: u.id, email: u.email });
  }

  async register(dto: RegisterDto) {
    if (dto.password !== dto.password_confirmation) {
      throw validationError({
        password_confirmation: ['Konfirmasi password tidak cocok'],
      });
    }
    if (await this.users.findOneBy({ email: dto.email })) {
      throw validationError({ email: ['Email sudah terdaftar'] });
    }

    try {
      const user = await this.users.save(
        this.users.create({
          name: dto.name,
          email: dto.email,
          password: await bcrypt.hash(dto.password, 10),
        }),
      );

      return {
        message: 'Registrasi berhasil',
        token: await this.token(user),
        user: this.publicUser(user),
      };
    } catch (err: unknown) {
      if (isDuplicateKeyError(err)) {
        throw validationError({ email: ['Email sudah terdaftar'] });
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    // password bertanda select:false, jadi diminta secara eksplisit
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: dto.email })
      .getOne();

    const passwordValid = await bcrypt.compare(
      dto.password,
      user?.password ?? DUMMY_PASSWORD_HASH,
    );
    if (!user || !passwordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return {
      message: 'Login berhasil',
      token: await this.token(user),
      user: this.publicUser(user),
    };
  }

  async me(userId: number) {
    const user = await this.users.findOneBy({ id: userId });
    if (!user) throw new UnauthorizedException('Pengguna tidak ditemukan');
    return { user: this.publicUser(user) };
  }

  logout(token: string) {
    this.blacklist.add(token);
    return { message: 'Logout berhasil' };
  }
}
