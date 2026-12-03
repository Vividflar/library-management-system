import { IsEnum, IsISO8601, IsOptional, Matches } from 'class-validator'
import { BorrowStatus } from '@prisma/client'

// There is deliberately no fineAmount or returnDate here: the server works
// those out itself, so a client can never send its own numbers.
export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus

  // Optional, and only used when marking a request BORROWED.
  // Format YYYY-MM-DD. If left out, the due date is 14 days from now.
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'dueDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true }, { message: 'dueDate must be a real calendar date' })
  dueDate?: string
}
