import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '@prisma/client';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Checks the route first, then the controller class, so @Roles works on either
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true; // route has no @Roles(), so any role may pass

    // req.user is set by JwtAuthGuard, which must run first in @UseGuards
    const { user } = context.switchToHttp().getRequest();
    if (!user) return false;

    return required.includes(user.role);
  }
}
