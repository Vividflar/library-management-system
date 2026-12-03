import { SpacesService } from './spaces.service.js';
export declare class SpacesController {
    private spacesService;
    constructor(spacesService: SpacesService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<{
        name: string;
        id: number;
        capacity: number;
    }[]>;
}
