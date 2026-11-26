import { UsersService } from './users.service.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: AuthenticatedRequest): Promise<{
        name: string;
        id: number;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        createdAt: Date;
    }>;
}
