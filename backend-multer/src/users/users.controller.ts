import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { JwtPayloadDto } from '../auth/dto/jwt-payload.dto';
import { handlePrismaError } from '../common/prisma-error.handler';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Query('search') search: string, @Request() req: any) {
    return this.usersService.findAll(search, req.user.sub);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await this.usersService.findOne(id);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      handlePrismaError(error, 'fetch user');
    }
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto,
    @Request() req: { user: JwtPayloadDto },
  ) {
    if (req.user.sub !== id) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }

    try {
      return await this.usersService.update(id, updateProfileDto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      handlePrismaError(error, 'update profile');
    }
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('id') id: string,
    @Request() req: { user: JwtPayloadDto },
  ) {
    if (req.user.sub !== id) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }

    try {
      return await this.usersService.remove(id);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      handlePrismaError(error, 'delete user');
    }
  }
}