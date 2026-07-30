import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { IUser } from '../models/types';

export const generateAccessToken = (user: IUser): string => {
  const options = {
    expiresIn: (process.env.JWT_ACCESS_EXPIRATION || '15m') as any,
  };
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'default_secret_for_development_purposes_only_12345',
    options
  );
};

export const generateRefreshToken = (user: IUser): string => {
  const options = {
    expiresIn: (process.env.JWT_REFRESH_EXPIRATION || '7d') as any,
  };
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'default_refresh_secret_for_development_purposes_only_12345',
    options
  );
};


export const sendTokenResponse = async (
  user: IUser,
  statusCode: number,
  res: Response
): Promise<void> => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token in user document
  user.refreshTokens.push(refreshToken);
  await user.save();

  // Access token cookie options
  const accessTokenCookieOptions = {
    httpOnly: true,
    expires: new Date(
      Date.now() + 15 * 60 * 1000 // 15 minutes in milliseconds
    ),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };

  // Refresh token cookie options
  const refreshTokenCookieOptions = {
    httpOnly: true,
    expires: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    ),
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/api/v1/auth/refresh', // only sent to refresh endpoint!
  };

  res.cookie('accessToken', accessToken, accessTokenCookieOptions);
  res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);

  res.status(statusCode).json({
    status: 'success',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};
