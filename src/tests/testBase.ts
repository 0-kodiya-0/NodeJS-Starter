import supertest from 'supertest';
import { Server } from 'http';
import mongoose from 'mongoose';
import { User } from '@src/models/user.model';
import type { IUserDocument } from '@types';

const createSuperTestSession = (app: Server) => {
  return supertest(app);
};

async function resetDatabase(drop: boolean = true, resetDB: boolean = true) {
  try {
    if (resetDB) {
      await User.deleteMany({});
    }

    if (drop) {
      await mongoose.connection.db.dropDatabase();
    }
  } catch (err) {
    console.error('Database reset error:', err);
    throw err;
  }
}

async function seedDatabase() {
  try {
    const testUsers = [
      {
        name: 'Test User 1',
        email: 'test1@example.com',
        password: 'password123',
      },
      {
        name: 'Test User 2',
        email: 'test2@example.com',
        password: 'password123',
      },
    ];

    const createdUsers: IUserDocument[] = [];
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user.toJSON());
    }

    return { users: createdUsers };
  } catch (err) {
    console.error('Database seed error:', err);
    throw err;
  }
}

export default {
  createSuperTestSession,
  resetDatabase,
  seedDatabase,
};
