import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common'
import { BookingStatus, BorrowStatus, Role } from '@prisma/client'
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service.js'
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto.js'
import { BookingsService } from '../bookings/bookings.service.js'
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import { RolesGuard } from '../auth/roles.guard.js'
import { Roles } from '../auth/roles.decorator.js'

// The librarian dashboard's routes. The same two guards from Week 2 protect
// them; @Roles on the class applies to every route below.
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.LIBRARIAN)
export class AdminController {
  constructor(
    private borrowRequestsService: BorrowRequestsService,
    private bookingsService: BookingsService,
  ) {}

  // GET /admin/borrow-requests?status=REQUESTED&page=1&limit=20
  @Get('borrow-requests')
  listBorrowRequests(
    @Query('status', new ParseEnumPipe(BorrowStatus, { optional: true })) status?: BorrowStatus,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.borrowRequestsService.findAll(status, page, limit)
  }

  @Patch('borrow-requests/:id')
  updateBorrowRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto)
  }

  // GET /admin/bookings?date=2026-03-10&spaceId=1&status=CONFIRMED
  @Get('bookings')
  listBookings(
    @Query('status', new ParseEnumPipe(BookingStatus, { optional: true })) status?: BookingStatus,
    @Query('spaceId', new ParseIntPipe({ optional: true })) spaceId?: number,
    @Query('date') date?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.bookingsService.findAll({ status, spaceId, date }, page, limit)
  }
}
