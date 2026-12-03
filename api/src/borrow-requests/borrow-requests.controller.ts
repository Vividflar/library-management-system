import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'
import { Role } from '@prisma/client'
import { BorrowRequestsService } from './borrow-requests.service.js'
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js'
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js'
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import { RolesGuard } from '../auth/roles.guard.js'
import { Roles } from '../auth/roles.decorator.js'
import type { AuthenticatedRequest } from '../auth/authenticated-request.js'

// Every route needs a valid token; individual routes add @Roles on top
@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private borrowRequestsService: BorrowRequestsService) {}

  // A patron requests a book (for example from their reading list)
  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.userId, dto)
  }

  // A patron's own requests
  @Get()
  findMine(@Req() req: AuthenticatedRequest) {
    return this.borrowRequestsService.findMine(req.user.userId)
  }

  // A patron withdraws their own request
  @Patch(':id/cancel')
  cancel(@Req() req: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.borrowRequestsService.cancelOwn(req.user.userId, id)
  }

  // A librarian changes a request's status (the fine is calculated on return)
  @Patch(':id')
  @Roles(Role.LIBRARIAN)
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBorrowRequestDto) {
    return this.borrowRequestsService.updateStatus(id, dto)
  }
}
