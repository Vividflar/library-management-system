var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards, } from '@nestjs/common';
import { Role } from '@prisma/client';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
let BorrowRequestsController = class BorrowRequestsController {
    borrowRequestsService;
    constructor(borrowRequestsService) {
        this.borrowRequestsService = borrowRequestsService;
    }
    create(req, dto) {
        return this.borrowRequestsService.create(req.user.userId, dto);
    }
    findMine(req) {
        return this.borrowRequestsService.findMine(req.user.userId);
    }
    cancel(req, id) {
        return this.borrowRequestsService.cancelOwn(req.user.userId, id);
    }
    updateStatus(id, dto) {
        return this.borrowRequestsService.updateStatus(id, dto);
    }
};
__decorate([
    Post(),
    __param(0, Req()),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateBorrowRequestDto]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "create", null);
__decorate([
    Get(),
    __param(0, Req()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "findMine", null);
__decorate([
    Patch(':id/cancel'),
    __param(0, Req()),
    __param(1, Param('id', ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "cancel", null);
__decorate([
    Patch(':id'),
    Roles(Role.LIBRARIAN),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, UpdateBorrowRequestDto]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "updateStatus", null);
BorrowRequestsController = __decorate([
    Controller('borrow-requests'),
    UseGuards(JwtAuthGuard, RolesGuard),
    __metadata("design:paramtypes", [BorrowRequestsService])
], BorrowRequestsController);
export { BorrowRequestsController };
//# sourceMappingURL=borrow-requests.controller.js.map