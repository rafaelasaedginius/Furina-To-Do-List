import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { ToggleStatusDto } from './dto/toggle-status.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          const ext = extname(file.originalname);
          cb(null, unique + ext);
        },
      }),
    }),
  )
  create(
    @Body() dto: CreateTaskDto,
    @Request() req: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    // console.log('REQ BODY:', dto);
    // console.log('REQ USER:', req.user);
    // console.log('FILES:', files);

    if (typeof dto.isPublic === 'string') {
      dto.isPublic = dto.isPublic === 'true';
    }
    if (dto.tags === undefined || dto.tags === null) {
      dto.tags = [];
    }
    else if (typeof dto.tags === "string") {
      dto.tags = dto.tags === "" ? [] : [dto.tags];
    }
    return this.tasksService.create(dto, req.user.sub, files);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Request() req: any, @Query() query: FilterTaskDto) {
    return this.tasksService.findAll(req.user.sub, query);
  }

  @Get('public/list')
  getPublicTasks(@Query() query: FilterTaskDto & { userId?: string }) {
    return this.tasksService.findPublicTasks(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.tasksService.findOne(id, req.user.sub);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
          cb(null, unique);
        },
      }),
    }),
  )
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Request() req: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    if (!dto.tags) {
      dto.tags = [];
    } else if (typeof dto.tags === "string") {
      dto.tags = dto.tags === "" ? [] : [dto.tags];
    }

    if (typeof dto.isPublic === "string") {
      dto.isPublic = dto.isPublic === "true";
    }

    if (dto.dueDate === "") {
      delete dto.dueDate;
    }
    if (typeof dto.removeFiles === "string") {
      dto.removeFiles = [dto.removeFiles];
    }
    return this.tasksService.update(id, dto, req.user.sub, files);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  toggleStatus(
    @Param('id') id: string,
    @Body() dto: ToggleStatusDto,
    @Request() req: any,
  ) {
    return this.tasksService.toggleStatus(id, req.user.sub, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @Request() req: any) {
    return this.tasksService.remove(id, req.user.sub);
  }
}