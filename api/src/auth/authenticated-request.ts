import type { Request } from 'express';
import type { Role } from '@prisma/client';

// Shape of req.user as returned by JwtStrategy.validate()
export interface JwtUser {
  userId: number;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user: JwtUser;
}
