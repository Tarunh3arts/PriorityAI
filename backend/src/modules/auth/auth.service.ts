import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../services/prisma';
import { config } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
import type { RegisterInput, LoginInput } from '../../types';

export const authService = {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new AppError('Email already registered', 409);
    }

    const password_hash = await bcrypt.hash(input.password, config.bcryptSaltRounds);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        password_hash,
      },
    });

    await prisma.activityLog.create({
      data: { user_id: user.id, action: 'registered' },
    });

    const token = jwt.sign({ userId: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: 86400,
    } as jwt.SignOptions);

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const valid = await bcrypt.compare(input.password, user.password_hash);
    if (!valid) {
      throw new AppError('Invalid email or password', 401);
    }

    await prisma.activityLog.create({
      data: { user_id: user.id, action: 'login' },
    });

    const token = jwt.sign({ userId: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: 86400,
    } as jwt.SignOptions);

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    };
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, created_at: true },
    });
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  },
};
