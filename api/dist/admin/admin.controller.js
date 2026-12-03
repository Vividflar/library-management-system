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
import { Body, Controller, DefaultValuePipe, Get, Param, ParseEnumPipe, ParseIntPipe, Patch, Query, UseGuards, } from '@nestjs/common';
import { BookingStatus, BorrowStatus, Role } from '@prisma/client';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js';
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto.js';
import { BookingsService } from '../bookings/bookings.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
let AdminController = class AdminController {
    borrowRequestsService;
    bookingsService;
    constructor(borrowRequestsService, bookingsService) {
        this.borrowRequestsService = borrowRequestsService;
        this.bookingsService = bookingsService;
    }
    listBorrowRequests(status, page, limit) {
        return this.borrowRequestsService.findAll(status, page, limit);
    }
    updateBorrowRequest(id, dto) {
        return this.borrowRequestsService.updateStatus(id, dto);
    }
    listBookings(status, spaceId, date, page, limit) {
        return this.bookingsService.findAll({ status, spaceId, date }, page, limit);
    }
};
__decorate([
    Get('borrow-requests'),
    __param(0, Query('status', new ParseEnumPipe(BorrowStatus, { optional: true }))),
    __param(1, Query('page', new DefaultValuePipe(1), ParseIntPipe)),
    __param(2, Query('limit', new DefaultValuePipe(20), ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listBorrowRequests", null);
__decorate([
    Patch('borrow-requests/:id'),
    __param(0, Param('id', ParseIntPipe)),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, UpdateBorrowRequestDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateBorrowRequest", null);
__decorate([
    Get('bookings'),
    __param(0, Query('status', new ParseEnumPipe(BookingStatus, { optional: true }))),
    __param(1, Query('spaceId', new ParseIntPipe({ optional: true }))),
    __param(2, Query('date')),
    __param(3, Query('page', new DefaultValuePipe(1), ParseIntPipe)),
    __param(4, Query('limit', new DefaultValuePipe(20), ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, String, Number, Number]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "listBookings", null);
AdminController = __decorate([
    Controller('admin'),
    UseGuards(JwtAuthGuard, RolesGuard),
    Roles(Role.LIBRARIAN),
    __metadata("design:paramtypes", [BorrowRequestsService,
        BookingsService])
], AdminController);
export { AdminController };
//# sourceMappingURL=admin.controller.js.map