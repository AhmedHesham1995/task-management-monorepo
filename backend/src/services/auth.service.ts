import User from '../models/User';
import { IUser } from '../models/types';
import AppError from '../utils/AppError';

export const registerUser = async (userData: Partial<IUser>): Promise<IUser> => {
  const { name, email, password, role } = userData;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email address is already in use', 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  return user;
};

export const loginUser = async (email: string, password: string): Promise<IUser> => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  return user;
};
