import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from 'vitest';
import testBase from '@src/tests/test.base';
import { startServer } from '@config/express.config';
import type { Server } from 'http';
import { initializeDB } from '@src/config/mongodb.config';
import { processCleanup } from '@src/utils/process.cleanup';
import TestAgent from 'supertest/lib/agent';
import { User } from '@src/models/user.model';

describe('Authentication API', () => {
  let testSession: TestAgent;
  let app: Server;

  // Setup and teardown
  beforeAll(async () => {
    app = await startServer();

    await initializeDB();

    testSession = testBase.createSuperTestSession(app);
    await testBase.resetDatabase();
    await testBase.seedDatabase();
  });

  afterAll(async () => {
    await processCleanup.cleanup();
  });

  describe('POST /api/auth/register', () => {
    beforeEach(async () => {
      await testBase.resetDatabase(false);
    });

    test('should handle invalid registration data', async () => {
      const testCases = [
        {
          userData: {
            name: '',
            email: 'test@example.com',
            password: 'password123',
          },
          expectedError: 'name is required',
        },
        {
          userData: {
            name: 'Test User',
            email: 'invalid-email',
            password: 'password123',
          },
          expectedError: 'invalid email',
        },
        {
          userData: {
            name: 'Test User',
            email: 'test@example.com',
            password: '123',
          },
          expectedError: 'password must be at least 6 characters',
        },
        {
          userData: {
            email: 'test@example.com',
            password: 'password123',
          },
          expectedError: 'name must be a string',
        },
      ];

      for (const testCase of testCases) {
        const response = await testSession
          .post('/api/auth/register')
          .send(testCase.userData);

        expect(response.status).toBe(400);
        expect(JSON.stringify(response.body).toLowerCase()).toContain(
          testCase.expectedError
        );
      }
    });

    test('should successfully register a new user and set cookie', async () => {
      const validResponse = await testSession.post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(validResponse.status).toBe(201);
      expect(validResponse.body.success).toBe(true);
      expect(validResponse.body.data).toHaveProperty('token');
      expect(validResponse.body.data).toHaveProperty('user');
      expect(validResponse.body.data.user.email).toBe('test@example.com');
      expect(validResponse.body.data.user.name).toBe('Test User');
      expect(validResponse.body.data.user).not.toHaveProperty('password');

      // Check that cookie is set
      expect(validResponse.headers['set-cookie']).toBeDefined();
      const cookieHeader = validResponse.headers['set-cookie'][0];
      expect(cookieHeader).toContain('authToken=');
      expect(cookieHeader).toContain('HttpOnly');
    });

    test('should prevent duplicate email registration', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      // First registration should succeed
      const firstResponse = await testSession
        .post('/api/auth/register')
        .send(userData);

      expect(firstResponse.status).toBe(201);

      // Second registration with same email should fail
      const secondResponse = await testSession
        .post('/api/auth/register')
        .send(userData);

      expect(secondResponse.status).toBe(400);
      expect(secondResponse.body.success).toBe(false);
      expect(secondResponse.body.error.message.toLowerCase()).toContain(
        'already exists'
      );
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      await testSession.post('/api/auth/register').send({
        name: 'Login Test User',
        email: 'login@example.com',
        password: 'password123',
      });
    });

    test('should handle invalid login data', async () => {
      const testCases = [
        {
          loginData: {
            email: '',
            password: 'password123',
          },
          expectedError: 'invalid email',
        },
        {
          loginData: {
            email: 'test@example.com',
            password: '',
          },
          expectedError: 'password is required',
        },
        {
          loginData: {
            email: 'invalid-email',
            password: 'password123',
          },
          expectedError: 'invalid email',
        },
      ];

      for (const testCase of testCases) {
        const response = await testSession
          .post('/api/auth/login')
          .send(testCase.loginData);

        expect(response.status).toBe(400);
        expect(JSON.stringify(response.body).toLowerCase()).toContain(
          testCase.expectedError
        );
      }
    });

    test('should reject invalid credentials', async () => {
      const testCases = [
        {
          email: 'nonexistent@example.com',
          password: 'password123',
        },
        {
          email: 'login@example.com',
          password: 'wrongpassword',
        },
      ];

      for (const testCase of testCases) {
        const response = await testSession
          .post('/api/auth/login')
          .send(testCase);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message.toLowerCase()).toContain('invalid');
      }
    });

    test('should successfully login with valid credentials and set cookie', async () => {
      const response = await testSession.post('/api/auth/login').send({
        email: 'login@example.com',
        password: 'password123',
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe('login@example.com');
      expect(response.body.data.user).not.toHaveProperty('password');

      // Check that cookie is set
      expect(response.headers['set-cookie']).toBeDefined();
      const cookieHeader = response.headers['set-cookie'][0];
      expect(cookieHeader).toContain('authToken=');
      expect(cookieHeader).toContain('HttpOnly');
    });
  });

  describe('GET /api/auth/me', () => {
    let authToken: string;
    let authCookies: string;

    beforeAll(async () => {
      const registerResponse = await testSession
        .post('/api/auth/register')
        .send({
          name: 'Me Test User',
          email: 'me@example.com',
          password: 'password123',
        });

      authToken = registerResponse.body.data.token;
      authCookies = registerResponse.headers['set-cookie'];
    });

    test('should require authentication', async () => {
      const response = await testSession.get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should reject invalid token', async () => {
      const response = await testSession
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should return current user with valid token with authorization header', async () => {
      const response = await testSession
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('me@example.com');
      expect(response.body.data.user.name).toBe('Me Test User');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    test('should return current user with valid token with cookie', async () => {
      const response = await testSession
        .get('/api/auth/me')
        .set('Cookie', authCookies);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('me@example.com');
      expect(response.body.data.user.name).toBe('Me Test User');
      expect(response.body.data.user).not.toHaveProperty('password');
    });
  });

  describe('PUT /api/auth/update', () => {
    let authToken: string;
    // let authCookies: string;
    // let userId: string;

    beforeAll(async () => {
      const registerResponse = await testSession
        .post('/api/auth/register')
        .send({
          name: 'Update Test User',
          email: 'update@example.com',
          password: 'password123',
        });

      authToken = registerResponse.body.data.token;
      // authCookies = registerResponse.headers['set-cookie'];
      // userId = registerResponse.body.data.user.id;
    });

    test('should require authentication', async () => {
      const response = await testSession
        .put('/api/auth/update')
        .send({ name: 'New Name' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should handle invalid update data', async () => {
      const testCases = [
        {
          updateData: {
            email: 'invalid-email',
          },
          expectedError: 'invalid email',
        },
        {
          updateData: {
            password: '123',
          },
          expectedError: 'password must be at least 6 characters',
        },
        {
          updateData: {
            name: '',
          },
          expectedError: 'name is required',
        },
      ];

      for (const testCase of testCases) {
        const response = await testSession
          .put('/api/auth/update')
          .set('Authorization', `Bearer ${authToken}`)
          .send(testCase.updateData);

        expect(response.status).toBe(400);
        expect(JSON.stringify(response.body).toLowerCase()).toContain(
          testCase.expectedError
        );
      }
    });

    test('should successfully update user name', async () => {
      const response = await testSession
        .put('/api/auth/update')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Name' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.name).toBe('Updated Name');
      expect(response.body.data.user.email).toBe('update@example.com');
    });

    test('should successfully update user email', async () => {
      const response = await testSession
        .put('/api/auth/update')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ email: 'updated@example.com' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('updated@example.com');
    });

    test('should successfully update user password', async () => {
      const response = await testSession
        .put('/api/auth/update')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ password: 'newpassword123' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify password was changed by logging in with new password
      const loginResponse = await testSession.post('/api/auth/login').send({
        email: 'updated@example.com',
        password: 'newpassword123',
      });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
    });

    test('should prevent updating to existing email', async () => {
      // Create another user first
      await testSession.post('/api/auth/register').send({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
      });

      const response = await testSession
        .put('/api/auth/update')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ email: 'other@example.com' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message.toLowerCase()).toContain(
        'already in use'
      );
    });
  });

  describe('POST /api/auth/logout', () => {
    let authCookies: string;

    beforeAll(async () => {
      const registerResponse = await testSession
        .post('/api/auth/register')
        .send({
          name: 'Logout Test User',
          email: 'logout@example.com',
          password: 'password123',
        });

      authCookies = registerResponse.headers['set-cookie'];
    });

    test('should require authentication', async () => {
      const response = await testSession.post('/api/auth/logout');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should successfully logout with valid cookie and clear cookie', async () => {
      const response = await testSession
        .post('/api/auth/logout')
        .set('Cookie', authCookies);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe('Logged out successfully');

      // Check that cookie is cleared
      expect(response.headers['set-cookie']).toBeDefined();
      const cookieHeader = response.headers['set-cookie'][0];
      expect(cookieHeader).toContain('authToken=;');
    });

    test('should successfully logout with valid Authorization header', async () => {
      const loginResponse = await testSession.post('/api/auth/login').send({
        email: 'logout@example.com',
        password: 'password123',
      });

      const response = await testSession
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${loginResponse.body.data.token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe('Logged out successfully');
    });
  });

  describe('Admin Routes', () => {
    let adminToken: string;
    let userToken: string;
    let adminId: string;
    let regularUserId: string;

    beforeAll(async () => {
      const adminUser = new User({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
        isVerified: true,
      });
      await adminUser.save();

      // Login as admin
      const adminLoginResponse = await testSession
        .post('/api/auth/login')
        .send({
          email: 'admin@example.com',
          password: 'password123',
        });

      adminToken = adminLoginResponse.body.data.token;
      adminId = adminLoginResponse.body.data.user.id;

      // Create regular user
      const userRegisterResponse = await testSession
        .post('/api/auth/register')
        .send({
          name: 'Regular User',
          email: 'regular@example.com',
          password: 'password123',
        });

      userToken = userRegisterResponse.body.data.token;
      regularUserId = userRegisterResponse.body.data.user.id;
    });

    describe('GET /api/auth/users', () => {
      test('should require authentication', async () => {
        const response = await testSession.get('/api/auth/users');

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });

      test('should require admin role', async () => {
        const response = await testSession
          .get('/api/auth/users')
          .set('Authorization', `Bearer ${userToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('Forbidden');
      });

      test('should return paginated users for admin', async () => {
        const response = await testSession
          .get('/api/auth/users')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('users');
        expect(response.body.data).toHaveProperty('pagination');
        expect(Array.isArray(response.body.data.users)).toBe(true);
        expect(response.body.data.pagination).toHaveProperty('currentPage');
        expect(response.body.data.pagination).toHaveProperty('totalPages');
        expect(response.body.data.pagination).toHaveProperty('totalUsers');
      });

      test('should handle pagination parameters', async () => {
        const response = await testSession
          .get('/api/auth/users?page=1&limit=2')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.pagination.currentPage).toBe(1);
        expect(response.body.data.pagination.usersPerPage).toBe(2);
        expect(response.body.data.users.length).toBeLessThanOrEqual(2);
      });
    });

    describe('GET /api/auth/stats', () => {
      test('should require authentication', async () => {
        const response = await testSession.get('/api/auth/stats');

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });

      test('should require admin role', async () => {
        const response = await testSession
          .get('/api/auth/stats')
          .set('Authorization', `Bearer ${userToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('Forbidden');
      });

      test('should return user statistics for admin', async () => {
        const response = await testSession
          .get('/api/auth/stats')
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.stats).toHaveProperty('totalUsers');
        expect(response.body.data.stats).toHaveProperty('verifiedUsers');
        expect(response.body.data.stats).toHaveProperty('unverifiedUsers');
        expect(response.body.data.stats).toHaveProperty('adminUsers');
        expect(typeof response.body.data.stats.totalUsers).toBe('number');
        expect(typeof response.body.data.stats.verifiedUsers).toBe('number');
        expect(typeof response.body.data.stats.unverifiedUsers).toBe('number');
        expect(typeof response.body.data.stats.adminUsers).toBe('number');
      });
    });

    describe('PUT /api/auth/users/:id/verify', () => {
      test('should require authentication', async () => {
        const response = await testSession
          .put(`/api/auth/users/${regularUserId}/verify`)
          .send({ isVerified: true });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });

      test('should require admin role', async () => {
        const response = await testSession
          .put(`/api/auth/users/${regularUserId}/verify`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ isVerified: true });

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('Forbidden');
      });

      test('should handle invalid verification data', async () => {
        const testCases = [
          {
            verifyData: {},
            expectedError: 'isVerified is required',
          },
          {
            verifyData: { isVerified: 'true' },
            expectedError: 'boolean',
          },
        ];

        for (const testCase of testCases) {
          const response = await testSession
            .put(`/api/auth/users/${regularUserId}/verify`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(testCase.verifyData);

          expect(response.status).toBe(400);
          expect(JSON.stringify(response.body).toLowerCase()).toContain(
            testCase.expectedError
          );
        }
      });

      test('should successfully verify user', async () => {
        const response = await testSession
          .put(`/api/auth/users/${regularUserId}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isVerified: true });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.isVerified).toBe(true);
        expect(response.body.data.message).toContain('verified successfully');
      });

      test('should successfully unverify user', async () => {
        const response = await testSession
          .put(`/api/auth/users/${regularUserId}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isVerified: false });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.user.isVerified).toBe(false);
        expect(response.body.data.message).toContain('unverified successfully');
      });

      test('should handle non-existent user', async () => {
        const fakeId = '507f1f77bcf86cd799439011';
        const response = await testSession
          .put(`/api/auth/users/${fakeId}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isVerified: true });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('not found');
      });
    });

    describe('DELETE /api/auth/users/:id', () => {
      let userToDeleteId: string;

      beforeEach(async () => {
        // Create a user to delete for each test
        const userToDelete = new User({
          name: 'User To Delete',
          email: `delete${Date.now()}@example.com`,
          password: 'password123',
        });
        await userToDelete.save();
        userToDeleteId = userToDelete._id.toString();
      });

      test('should require authentication', async () => {
        const response = await testSession.delete(
          `/api/auth/users/${userToDeleteId}`
        );

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });

      test('should require admin role', async () => {
        const response = await testSession
          .delete(`/api/auth/users/${userToDeleteId}`)
          .set('Authorization', `Bearer ${userToken}`);

        expect(response.status).toBe(403);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain('Forbidden');
      });

      test('should successfully delete user', async () => {
        const response = await testSession
          .delete(`/api/auth/users/${userToDeleteId}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.deletedUser).toHaveProperty('email');
        expect(response.body.data.message).toContain('deleted successfully');

        // Verify user is actually deleted
        const deletedUser = await User.findById(userToDeleteId);
        expect(deletedUser).toBeNull();
      });

      test('should prevent admin from deleting themselves', async () => {
        const response = await testSession
          .delete(`/api/auth/users/${adminId}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain(
          'cannot delete your own account'
        );
      });

      test('should handle non-existent user', async () => {
        const fakeId = '507f1f77bcf86cd799439011';
        const response = await testSession
          .delete(`/api/auth/users/${fakeId}`)
          .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toContain("couldn't be deleted");
      });
    });
  });
});
