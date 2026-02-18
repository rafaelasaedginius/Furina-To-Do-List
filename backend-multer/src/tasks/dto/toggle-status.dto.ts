import { IsEnum } from 'class-validator';
import { Status } from '@prisma/client';

export class ToggleStatusDto{
    @IsEnum(Status)
    status: Status;
}