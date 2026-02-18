import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsDateString,
  IsArray,
  IsBoolean,
  MaxLength,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { Priority, TagEnum } from '@prisma/client';

export class CreateTaskDto {
  @IsNotEmpty({message: 'Judul tidak boleh kosong!'})
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(25000)
  description?: string;

  @IsNotEmpty({message: 'Prioritas harus ditentukan!'})
  @IsEnum(Priority)
  priority: Priority;

  @IsNotEmpty({message: 'Harus ada tenggat yang ditetapkan!'})
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  isPublic?: boolean;

  @IsOptional()
  @IsString({ each: true })
  tags?: string[];
}