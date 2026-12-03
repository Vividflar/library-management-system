import { IsInt, Min } from 'class-validator'

// Only the book is chosen by the client. The patron comes from the JWT, and the
// status, dates and fine are set by the server.
export class CreateBorrowRequestDto {
  @IsInt()
  @Min(1)
  bookId!: number
}
