import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';
import * as path from 'path';
import * as fs from 'fs';

describe('App (e2e) - Complete Flow', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let user1Token: string;
  let user1Id: string;
  let user2Token: string;
  let user2Id: string;
  let taskId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
  });

  beforeEach(async () => {
    await prisma.file.deleteMany();
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.file.deleteMany();
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
    await app.close();
  });

  describe('Authentication Flow', () => {
    it('should register a new user (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'User One',
          username: 'user1',
          email: 'user1@test.com',
          password: 'Password123!',
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('refresh_token');
      expect(response.body.user).toHaveProperty('username', 'user1');

      user1Token = response.body.access_token;
      user1Id = response.body.user.id;
    });

    it('should fail registration with invalid email (400)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Bad User',
          username: 'baduser',
          email: 'not-an-email',
          password: 'Password123!',
        })
        .expect(400);
    });

    it('should fail registration with short password (400)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Bad User',
          username: 'baduser',
          email: 'bad@test.com',
          password: 'short',
        })
        .expect(400);
    });

    it('should login with correct credentials (201)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Login User',
          username: 'loginuser',
          email: 'login@test.com',
          password: 'Password123!',
        });

      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'loginuser',
          password: 'Password123!',
        })
        .expect(201);

      expect(response.body).toHaveProperty('access_token');
      expect(response.body.user).toHaveProperty('username', 'loginuser');
    });

    it('should fail login with wrong password (401)', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Test User',
          username: 'testuser',
          email: 'test@test.com',
          password: 'Password123!',
        });

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: 'testuser',
          password: 'WrongPassword!',
        })
        .expect(401);
    });
  });

  describe('Users Management', () => {
    beforeEach(async () => {
      const user1Response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'User One',
          username: `user1_${Date.now()}`,
          email: `user1_${Date.now()}@test.com`,
          password: 'Password123!',
        });
      user1Token = user1Response.body.access_token;
      user1Id = user1Response.body.user.id;

      const user2Response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'User Two',
          username: `user2_${Date.now()}`,
          email: `user2_${Date.now()}@test.com`,
          password: 'Password123!',
        });
      user2Token = user2Response.body.access_token;
      user2Id = user2Response.body.user.id;
    });

    it('should get list of users excluding self (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(1);
      expect(response.body[0].id).toBe(user2Id);
    });

    it('should fail to get users without token (401)', async () => {
      await request(app.getHttpServer()).get('/users').expect(401);
    });

    it('should get user by ID (200)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/users/${user1Id}`)
        .expect(200);

      expect(response.body.id).toBe(user1Id);
      expect(response.body).toHaveProperty('username');
      expect(response.body).not.toHaveProperty('password');
    });

    it('should return 404 for non-existent user', async () => {
      await request(app.getHttpServer())
        .get('/users/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });

    it('should update own profile (200)', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/users/${user1Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ name: 'Updated Name' })
        .expect(200);

      expect(response.body.name).toBe('Updated Name');
    });

    it('should fail to update another user profile (403)', async () => {
      await request(app.getHttpServer())
        .patch(`/users/${user2Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ name: 'Hacked Name' })
        .expect(403);
    });

    it('should delete own profile (200)', async () => {
      await request(app.getHttpServer())
        .delete(`/users/${user1Id}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      const deleted = await prisma.user.findUnique({
        where: { id: user1Id },
      });
      expect(deleted).toBeNull();
    });
  });

  describe('Tasks Management', () => {
    beforeEach(async () => {
      const userResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Task User',
          username: `taskuser_${Date.now()}`,
          email: `task_${Date.now()}@test.com`,
          password: 'Password123!',
        });
      user1Token = userResponse.body.access_token;
      user1Id = userResponse.body.user.id;
      const user2Response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Another User',
          username: `another_${Date.now()}`,
          email: `another_${Date.now()}@test.com`,
          password: 'Password123!',
        });
      user2Token = user2Response.body.access_token;
      user2Id = user2Response.body.user.id;
    });

    it('should create a task (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Test Task',
          description: 'Task description',
          priority: 'MEDIUM',
          dueDate: '2025-12-31',
          isPublic: false,
          tags: [],
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Test Task');
      taskId = response.body.id;
    });

    it('should fail to create task without auth (401)', async () => {
      await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Unauthorized Task',
          priority: 'HIGH',
          dueDate: '2025-12-31',
        })
        .expect(401);
    });

    it('should fail to create task with missing required fields (400)', async () => {
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Incomplete Task',
        })
        .expect(400);
    });

    it('should get all user tasks (200)', async () => {
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'My Task',
          priority: 'HIGH',
          dueDate: '2025-12-31',
        });

      const response = await request(app.getHttpServer())
        .get('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should get task by ID (200)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Specific Task',
          priority: 'LOW',
          dueDate: '2025-12-31',
        });
      const taskId = createResponse.body.id;
      const response = await request(app.getHttpServer())
        .get(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response.body.id).toBe(taskId);
      expect(response.body.title).toBe('Specific Task');
    });

    it('should update own task (200)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Original Task',
          priority: 'MEDIUM',
          dueDate: '2025-12-31',
        });

      const taskId = createResponse.body.id;

      const response = await request(app.getHttpServer())
        .put(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Updated Task',
          priority: 'HIGH',
        })
        .expect(200);

      expect(response.body.title).toBe('Updated Task');
      expect(response.body.priority).toBe('HIGH');
    });

    it('should fail to update another user task (403)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'User1 Task',
          priority: 'MEDIUM',
          dueDate: '2025-12-31',
        });

      const taskId = createResponse.body.id;
      await request(app.getHttpServer())
        .put(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({
          title: 'Hacked Task',
        })
        .expect(403);
    });

    it('should toggle task status (200)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Status Task',
          priority: 'MEDIUM',
          dueDate: '2025-12-31',
        });

      const taskId = createResponse.body.id;
      const response = await request(app.getHttpServer())
        .put(`/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          status: 'COMPLETED',
        })
        .expect(200);

      expect(response.body.status).toBe('COMPLETED');
    });

    it('should delete own task (200)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Delete Task',
          priority: 'LOW',
          dueDate: '2025-12-31',
        });

      const taskId = createResponse.body.id;

      await request(app.getHttpServer())
        .delete(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      const deleted = await prisma.task.findUnique({
        where: { id: taskId },
      });
      expect(deleted).toBeNull();
    });

    it('should get public tasks without auth (200)', async () => {
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Public Task',
          priority: 'HIGH',
          dueDate: '2025-12-31',
          isPublic: true,
        });

      const response = await request(app.getHttpServer())
        .get('/tasks/public/list')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].isPublic).toBe(true);
    });
  });

  describe('File Upload', () => {
    beforeEach(async () => {
      const userResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Upload User',
          username: `uploaduser_${Date.now()}`,
          email: `upload_${Date.now()}@test.com`,
          password: 'Password123!',
        });
      user1Token = userResponse.body.access_token;
      user1Id = userResponse.body.user.id;
    });

    it('should upload image file successfully (200)', async () => {
      const imageBuffer = Buffer.from('fake-image-data');

      const response = await request(app.getHttpServer())
        .post('/upload')
        .set('Authorization', `Bearer ${user1Token}`)
        .attach('file', imageBuffer, 'test-image.jpg')
        .expect(201);

      expect(response.body).toHaveProperty('imagePath');
      expect(response.body.imagePath).toBeTruthy();
      expect(response.body.imagePath).toMatch(/^image-\d+\.jpg$/);
    });

    it('should fail to upload without authentication (401)', async () => {
      const imageBuffer = Buffer.from('fake-image-data');

      await request(app.getHttpServer())
        .post('/upload')
        .attach('file', imageBuffer, 'test.jpg')
        .expect(401);
    });

    it('should fail to upload non-image file (400)', async () => {
      const textBuffer = Buffer.from('not an image');

      await request(app.getHttpServer())
        .post('/upload')
        .set('Authorization', `Bearer ${user1Token}`)
        .attach('file', textBuffer, 'document.txt')
        .expect(400);
    });

    it('should fail to upload file exceeding size limit (413)', async () => {
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024);

      await request(app.getHttpServer())
        .post('/upload')
        .set('Authorization', `Bearer ${user1Token}`)
        .attach('file', largeBuffer, 'large-image.jpg')
        .expect(413);
    });

    it('should create task with file attachments (201)', async () => {
      const imageBuffer = Buffer.from('fake-image-data');

      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .field('title', 'Task with Image')
        .field('priority', 'HIGH')
        .field('dueDate', '2025-12-31')
        .attach('files', imageBuffer, 'task-image.jpg')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Task with Image');
      expect(response.body.attachments).toBeDefined();
      expect(Array.isArray(response.body.attachments)).toBe(true);
      
      if (response.body.attachments.length > 0) {
        expect(response.body.attachments[0]).toHaveProperty('filename');
        expect(response.body.attachments[0]).toHaveProperty('path');
      }
    });

    it('should update task with new file attachments (200)', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Task to Update',
          priority: 'MEDIUM',
          dueDate: '2025-12-31',
        });

      const taskId = createResponse.body.id;
      const imageBuffer = Buffer.from('new-file-data');

      const response = await request(app.getHttpServer())
        .put(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${user1Token}`)
        .field('title', 'Updated Task with File')
        .field('priority', 'HIGH')
        .attach('files', imageBuffer, 'new-attachment.jpg')
        .expect(200);

      expect(response.body.title).toBe('Updated Task with File');
      expect(response.body.attachments).toBeDefined();
    });

    it('should handle task creation without file (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${user1Token}`)
        .send({
          title: 'Task without Files',
          priority: 'LOW',
          dueDate: '2025-12-31',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.attachments).toBeDefined();
      expect(response.body.attachments.length).toBe(0);
    });
  });

  describe('Complete User Flow - Integration', () => {
    it('should complete: register → login → create task → update task → delete task → logout', async () => {
      const uniqueId = Date.now();
      const registerResponse = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          name: 'Flow User',
          username: `flowuser_${uniqueId}`,
          email: `flow_${uniqueId}@test.com`,
          password: 'Password123!',
        })
        .expect(201);

      const token = registerResponse.body.access_token;
      const userId = registerResponse.body.user.id;
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          username: `flowuser_${uniqueId}`,
          password: 'Password123!',
        })
        .expect(201);

      expect(loginResponse.body).toHaveProperty('access_token');

      const createTaskResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Flow Task',
          priority: 'HIGH',
          dueDate: '2025-12-31',
          isPublic: true,
        })
        .expect(201);

      const taskId = createTaskResponse.body.id;
      const getTaskResponse = await request(app.getHttpServer())
        .get(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(getTaskResponse.body.title).toBe('Flow Task');

      await request(app.getHttpServer())
        .put(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Flow Task',
          priority: 'MEDIUM',
        })
        .expect(200);

      await request(app.getHttpServer())
        .put(`/tasks/${taskId}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          status: 'COMPLETED',
        })
        .expect(200);

      await request(app.getHttpServer())
        .delete(`/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const verifyDeleted = await prisma.task.findUnique({
        where: { id: taskId },
      });
      expect(verifyDeleted).toBeNull();
      await request(app.getHttpServer())
        .delete('/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });
  });
});