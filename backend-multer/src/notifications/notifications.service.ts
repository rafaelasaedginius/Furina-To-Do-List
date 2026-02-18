import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma.service';
import { isSameDay } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);

    constructor(private prisma: PrismaService) { }
    private transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    async sendTaskReminderEmail(user: any, task: any) {
        const mail = {
            from: 'No Reply <no-reply@app.com>',
            to: user.email,
            subject: `⏰ Task Reminder: ${task.title}`,
            html: `
  <div style="font-family: Arial, sans-serif; color: #333; padding: 20px;">
    <div style="text-align: center;">
        <img src="https://cdn-icons-png.flaticon.com/512/565/565547.png" 
             alt="Reminder Icon" width="80" style="margin-bottom: 20px;" />
    </div>
    
    <h2 style="color: #4A90E2; text-align: center;">🔔 Task Reminder</h2>

    <p>Hi <b>${user.name ?? ""}</b> 👋,</p>

    <p>Ini adalah pengingat bahwa task berikut sudah mendekati waktu tenggatnya:</p>

    <div style="
      background: #f4f6f8; 
      padding: 15px; 
      border-radius: 8px; 
      margin: 20px 0;
      border-left: 5px solid #4A90E2;
    ">
      <p><b>📌 Title:</b> ${task.title}</p>
      <p><b>📝 Description:</b> ${task.description ?? '-'}</p>
      <p><b>📅 Due Date:</b> ${task.dueDate}</p>
    </div>

    <p>
      Pastikan untuk menyelesaikannya tepat waktu ya!  
      Jika task ini sudah tidak relevan atau ingin diperbarui, silakan ubah melalui aplikasi.  
    </p>

    <p>Semangat dan semoga harimu produktif! 💼✨</p>

    <hr style="margin-top: 30px; opacity: 0.3;" />

    <p style="font-size: 12px; color: #888; text-align: center;">
      Email ini dikirim secara otomatis oleh sistem reminder.<br>
      Jangan reply ke email ini.
    </p>
  </div>
  `,
        };

        await this.transporter.sendMail(mail);
    }
    @Cron('0 9 * * *', {
        timeZone: 'Asia/Jakarta',
    })
    async checkDueTasks() {
        const now = new Date();
        const nowJakarta = toZonedTime(now, 'Asia/Jakarta');

        const tasks = await this.prisma.task.findMany({
            where: { status: 'PENDING' },
            include: { user: true },
        });

        for (const task of tasks) {
            if (!task.dueDate) continue;
            const dueJakarta = toZonedTime(task.dueDate, 'Asia/Jakarta');

            if (isSameDay(nowJakarta, dueJakarta)) {
                await this.sendTaskReminderEmail(task.user, task);
                this.logger.log(`Reminder sent for task ${task.id}`);
            }
        }
    }
}