import type { Request } from 'express';

export interface AuthUser {
  id: number;
  email: string;
}

export interface AuthRequest extends Request {
  user: AuthUser;
  token: string;
}
