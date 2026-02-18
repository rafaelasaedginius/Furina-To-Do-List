import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async findAll(search?: string, excludeId?: string) {
    return this.prisma.user.findMany({
      where: {
        id: { not: excludeId },
        ...(search
          ? {
            username: { contains: search },
          }
          : {}),
      },
      select: {
        id: true,
        username: true,
        name: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
      }
    });
    if (!user) throw new NotFoundException('User not found!');
    return user;
  }

  async update(id: string, updateProfileDto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id },
      data: {
        name: updateProfileDto.name,
        email: updateProfileDto.email,
        username: updateProfileDto.username,
      },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
      }
    });
  }

  async remove(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }
}
