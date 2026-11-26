import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateGenreDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  // lowercase words separated by single hyphens, e.g. "science-fiction"
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters/numbers separated by hyphens',
  })
  slug!: string;
}
