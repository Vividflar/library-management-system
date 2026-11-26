import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

// Note: there is deliberately no "role" field. With whitelist: true any role a
// client sends is stripped, so every self-registered account is a PATRON.
export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}
