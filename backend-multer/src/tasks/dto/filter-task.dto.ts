import { IsString, MaxLength, IsOptional, IsEnum, IsDateString, IsNumberString } from 'class-validator';
import { Status, Priority, TagEnum } from '@prisma/client';

export class FilterTaskDto {
    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsEnum(Status)
    status?: Status;

    @IsOptional()
    @IsEnum(Priority)
    priority?: Priority;

    @IsOptional()
    @IsEnum(TagEnum, { each: true })
    tags?: TagEnum[]

    @IsOptional()
    @IsDateString()
    dueDate?: string;

    // @IsOptional()
    // @IsNumberString()
    // page?: string;

    // @IsOptional()
    // @IsNumberString()
    // limit?: string;
}