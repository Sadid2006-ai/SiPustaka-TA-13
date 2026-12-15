import { Injectable } from '@nestjs/common';

// Daftar token yang sudah logout (disimpan di memori, hilang saat server restart)
@Injectable()
export class TokenBlacklistService {
  private readonly revoked = new Set<string>();

  add(token: string) {
    this.revoked.add(token);
  }

  has(token: string) {
    return this.revoked.has(token);
  }
}
