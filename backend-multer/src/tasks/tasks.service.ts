import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { ToggleStatusDto } from './dto/toggle-status.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) { }

  create(dto: CreateTaskDto, userId: string, files?: Express.Multer.File[]) {
    if (!dto.tags) {
      dto.tags = [];
    } else if (typeof dto.tags === "string") {
      dto.tags = dto.tags === "" ? [] : [dto.tags];
    }
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description ?? null,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        isPublic: dto.isPublic ?? false,
        tags: dto.tags ?? [],
        userId,
        attachments: {
          create:
            files?.map((file) => ({
              filename: file.originalname,
              path: file.filename,
            })) ?? [],
        },
      },
      include: { attachments: true },
    });
  }

  async findAll(userId: string, query: FilterTaskDto) {
    const { search, priority, status, tags, dueDate } = query;

    let tasks = await this.prisma.task.findMany({
      where: {
        userId,
        title: search ? { contains: search } : undefined,
        priority: priority ?? undefined,
        status: status ?? undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
      orderBy: { createdAt: 'desc' },
      include: { attachments: true },
    });

    if (tags && tags.length > 0) {
      tasks = tasks.filter((task) =>
        (task.tags as string[])?.some((t) => tags.includes(t as any))
      );
    }

    return tasks;
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { attachments: true, user: true },
    });

    if (!task) throw new ForbiddenException('Task not found');
    if (task.userId !== userId && !task.isPublic)
      throw new ForbiddenException('This task is private');

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, userId: string, files?: Express.Multer.File[]) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (dto.tags === undefined || dto.tags === null) {
      dto.tags = [];
    }
    else if (typeof dto.tags === "string") {
      dto.tags = dto.tags === "" ? [] : [dto.tags];
    }
    if (!task) throw new ForbiddenException('Task not found');
    if (task.userId !== userId) throw new ForbiddenException('Not your task');

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description ?? null,
        priority: dto.priority,
        isPublic: dto.isPublic,
        tags: dto.tags,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
      include: { attachments: true },
    });

    if (files && files.length > 0) {
      await this.prisma.file.createMany({
        data: files.map(f => ({
          filename: f.originalname,
          path: f.filename,
          taskId: id,
        })),
      });
    }
    if (dto.removeFiles && dto.removeFiles.length > 0) {
      await this.prisma.file.deleteMany({
        where: {
          id: { in: dto.removeFiles },
          taskId: id,
        },
      });
    }

    return this.prisma.task.findUnique({ where: { id }, include: { attachments: true } });
  }

  async toggleStatus(id: string, userId: string, dto: ToggleStatusDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new ForbiddenException('Task not found');
    if (task.userId !== userId) throw new ForbiddenException('Not your task');

    return this.prisma.task.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  async remove(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) throw new ForbiddenException('Task not found');
    if (task.userId !== userId) throw new ForbiddenException('Not your task');

    return this.prisma.task.delete({ where: { id } });
  }

  async findPublicTasks(query: FilterTaskDto & { userId?: string }) {
    const { search, priority, status, tags: rawTags, dueDate, userId } = query;
    const tags: string[] =
      rawTags === undefined || rawTags === null
        ? []
        : Array.isArray(rawTags)
          ? rawTags.map(String)
          : [String(rawTags)];

    let tasks = await this.prisma.task.findMany({
      where: {
        isPublic: true,
        userId: userId ?? undefined,
        title: search ? { contains: search } : undefined,
        priority: priority ?? undefined,
        status: status ?? undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
      },
      include: {
        user: { select: { username: true } },
        attachments: true
      },
    });

    if (tags.length > 0) {
      tasks = tasks.filter((task) => {
        const taskTags = (task.tags as string[]) ?? [];
        return taskTags.some((t) => tags.includes(t));
      });
    }

    return tasks;
  }
}
