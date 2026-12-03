import { IsInt, IsISO8601, Matches, Min } from 'class-validator'

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

// The person booking comes from the JWT, never from the request body.
export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId!: number

  // YYYY-MM-DD
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true }, { message: 'date must be a real calendar date' })
  date!: string

  // 24-hour HH:MM, e.g. "09:30"
  @Matches(TIME_PATTERN, { message: 'startTime must be in HH:MM (24-hour) format' })
  startTime!: string

  @Matches(TIME_PATTERN, { message: 'endTime must be in HH:MM (24-hour) format' })
  endTime!: string
}
