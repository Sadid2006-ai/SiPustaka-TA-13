import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthRequest } from './auth.types.js';
import { TokenBlacklistService } from './token-blacklist.service.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token || this.blacklist.has(token)) {
      throw new UnauthorizedException(
        'Anda belum login atau token tidak valid',
      );
    }

    try {
      const payload = await this.jwt.verifyAsync<{
        sub: number;
        email: string;
      }>(token);
      req.user = { id: payload.sub, email: payload.email };
      req.token = token;
      return true;
    } catch {
      throw new UnauthorizedException(
        'Token tidak valid atau sudah kedaluwarsa',
      );
    }
  }
}
