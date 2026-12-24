import { IsEmail, IsOptional, IsUUID, IsString, Matches, MaxLength } from 'class-validator';

export class CreateSchoolDto {
  @IsString()
  @MaxLength(160)
  name!: string;

  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() province?: string;
  @IsOptional() @IsString() district?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() responsibleName?: string;
  @IsOptional() @IsUUID() planId?: string;
}
