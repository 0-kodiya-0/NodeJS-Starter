import type { IUserDocument } from '@types';

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role?: 'user' | 'admin';
}

export interface UpdatePasswordData {
  oldPassword?: string;
  newPassword?: string;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  password?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedUsers {
  users: IUserDocument[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalUsers: number;
    usersPerPage: number;
  };
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdatePasswordResponse {
  id: string;
  updated: boolean;
}
