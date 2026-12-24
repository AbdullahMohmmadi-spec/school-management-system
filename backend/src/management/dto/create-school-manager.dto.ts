import { IsEmail, IsOptional, IsString, MinLength, MaxLength } from 'class-validator';

export class CreateSchoolManagerDto {
  @IsString()
  @MaxLength(80)
  username!: string;

  @IsString()
  @MinLength(12)
  password!: string;

  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() phone?: string;
}
