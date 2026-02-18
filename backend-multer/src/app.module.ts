import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TasksModule } from './tasks/tasks.module';
import { UploadModule } from './files/files.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ UsersModule, TasksModule, AuthModule, UploadModule, NotificationsModule, ScheduleModule.forRoot() ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
