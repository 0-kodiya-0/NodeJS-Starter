import jwt from 'jsonwebtoken';
import { User } from '@src/models/user.model';
import { getJwtSecret } from '@config/env.config.ts';
import { logger } from '@utils/logger.ts';
import type {
  CreateUserData,
  IUserDocument,
  PaginatedUsers,
  PaginationOptions,
  UpdatePasswordData,
  UpdatePasswordResponse,
  UpdateUserData,
  UserResponse,
} from '@types';
import {
  AuthError,
  BadRequestError,
  NotFoundError,
  ValidationError,
} from '@types';

export class UserService {
  static generateToken(userId: string): string {
    return jwt.sign({ userId }, getJwtSecret(), {
      expiresIn: '7d',
    });
  }

  /**
   * Convert User model to response format (removes sensitive data)
   */
  static toUserResponse(user: IUserDocument): UserResponse {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  static async createUser(
    userData: CreateUserData
  ): Promise<{ user: UserResponse; token: string }> {
    logger.info(`Creating user with email: ${userData.email}`);

    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new BadRequestError('User already exists with this email address');
    }

    const user = new User({
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'user',
      isVerified: false,
    });

    await user.save();

    const token = this.generateToken(user._id.toString());

    logger.info(`User created successfully: ${user.email}`);

    return {
      user: this.toUserResponse(user),
      token,
    };
  }

  static async authenticateUser(
    email: string,
    password: string
  ): Promise<{ user: UserResponse; token: string }> {
    logger.info(`Authentication attempt for: ${email}`);

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AuthError('Invalid email or password');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AuthError('Invalid email or password');
    }

    if (!user.isVerified) {
      throw new AuthError('Account is not verified');
    }

    const token = this.generateToken(user._id.toString());

    logger.info(`User authenticated successfully: ${user.email}`);

    return {
      user: this.toUserResponse(user),
      token,
    };
  }

  static async getUserById(userId: string): Promise<UserResponse> {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return this.toUserResponse(user);
  }

  static async updatePassword(
    userId: string,
    updateData: UpdatePasswordData
  ): Promise<UpdatePasswordResponse> {
    logger.info(`Updating user password: ${userId}`);

    // Validate at least one field is provided
    if (!updateData.oldPassword || !updateData.newPassword) {
      throw new ValidationError(
        'Old Password and new Password must be provided'
      );
    }

    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isPasswordValid = await user.comparePassword(updateData.oldPassword);
    if (!isPasswordValid) {
      throw new AuthError('Invalid password');
    }

    user.password = updateData.newPassword;

    await user.save();

    logger.info(`User profile updated: ${user.email}`);

    return { id: user._id.toString(), updated: true };
  }

  static async updateUser(
    userId: string,
    updateData: UpdateUserData
  ): Promise<UserResponse> {
    logger.info(`Updating user profile: ${userId}`);

    // Validate at least one field is provided
    if (!updateData.name && !updateData.email) {
      throw new ValidationError(
        'At least one field (name or email) must be provided'
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await User.findOne({ email: updateData.email });
      if (existingUser) {
        throw new BadRequestError('Email is already in use by another user');
      }
      user.email = updateData.email;
    }

    if (updateData.name) {
      user.name = updateData.name;
    }

    await user.save();

    logger.info(`User profile updated: ${user.email}`);

    return this.toUserResponse(user);
  }

  static async getAllUsers(
    options: PaginationOptions = {}
  ): Promise<Omit<PaginatedUsers, 'password'>> {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;

    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUsers = await User.countDocuments({});

    return {
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        usersPerPage: limit,
      },
    };
  }

  static async verifyUser(
    userId: string,
    isVerified: boolean
  ): Promise<UserResponse> {
    logger.info(`${isVerified ? 'Verifying' : 'Unverifying'} user: ${userId}`);

    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    user.isVerified = isVerified;
    await user.save();

    logger.info(
      `User ${isVerified ? 'verified' : 'unverified'}: ${user.email}`
    );

    return this.toUserResponse(user);
  }

  static async deleteUser(
    userId: string,
    adminId: string
  ): Promise<UserResponse> {
    logger.info(`Deleting user: ${userId}`);

    if (userId === adminId) {
      throw new BadRequestError('You cannot delete your own account');
    }

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new NotFoundError("User couldn't be deleted");
    }

    const deletedUserData = this.toUserResponse(user);

    logger.info(`User deleted: ${user.email}`);

    return deletedUserData;
  }

  static async getUserStats(): Promise<{
    totalUsers: number;
    verifiedUsers: number;
    unverifiedUsers: number;
    adminUsers: number;
  }> {
    const [totalUsers, verifiedUsers, adminUsers] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ isVerified: true }),
      User.countDocuments({ role: 'admin' }),
    ]);

    return {
      totalUsers,
      verifiedUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      adminUsers,
    };
  }
}
