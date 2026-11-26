import type { Request } from 'express';
import type { Role } from '@prisma/client';
export interface JwtUser {
    userId: number;
    role: Role;
}
export interface AuthenticatedRequest extends Request {
    user: JwtUser;
}
