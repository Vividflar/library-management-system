import { PrismaService } from '../prisma/prisma.service.js';
export declare class SpacesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: number;
        capacity: number;
    }[]>;
}
