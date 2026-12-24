import { UserRoleName } from '@prisma/client';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  username!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsBoolean()
  rememberMe = false;

  @IsOptional()
  @IsEnum(UserRoleName)
  role?: UserRoleName;
}
