import { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import type { AuthRequest, ApiResponse } from '../types/index.js';
import type { RegisterInput, LoginInput, UpdateProfileInput } from '../utils/validation.js';

export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response<ApiResponse>
) {
  try {
    const result = await authService.register(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Registration failed';
    res.status(400).json({ success: false, error: message });
  }
}

export async function login(
  req: Request<unknown, unknown, LoginInput>,
  res: Response<ApiResponse>
) {
  try {
    const result = await authService.login(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    res.status(401).json({ success: false, error: message });
  }
}

export async function logout(req: Request, res: Response<ApiResponse>) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      await authService.logout(refreshToken);
    }

    res.clearCookie('refreshToken');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Logout failed' });
  }
}

export async function refresh(req: Request, res: Response<ApiResponse>) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      res.status(401).json({ success: false, error: 'Refresh token required' });
      return;
    }

    const result = await authService.refresh(refreshToken);
    if (!result) {
      res.clearCookie('refreshToken');
      res.status(401).json({ success: false, error: 'Invalid refresh token' });
      return;
    }

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      data: { accessToken: result.accessToken },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Token refresh failed' });
  }
}

export async function me(req: AuthRequest, res: Response<ApiResponse>) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const user = await authService.getUser(req.user.userId);
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get user' });
  }
}

export async function updateProfile(
  req: AuthRequest,
  res: Response<ApiResponse>
) {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Not authenticated' });
      return;
    }

    const user = await authService.updateUser(req.user.userId, req.body as UpdateProfileInput);
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
}
