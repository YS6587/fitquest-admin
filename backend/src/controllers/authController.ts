import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User } from '../models/index.js';
import { Role } from '../models/index.js';
import { Permission } from '../models/index.js';
import { jwtConfig } from '../config/jwt.js';
import {
  successResponse,
  badRequestResponse,
  unauthorizedResponse,
  errorResponse,
} from '../utils/response.js';

interface LoginRequest {
  username: string;
  password: string;
}

interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { username, password } = req.body as LoginRequest;

    // Validate input
    if (!username || !password) {
      badRequestResponse(res, 'Username and password are required');
      return;
    }

    // Find user by username
    const user = await User.findOne({
      where: { username },
      include: [
        {
          model: Role,
          as: 'role',
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['code'],
            },
          ],
        },
      ],
    });

    if (!user) {
      unauthorizedResponse(res, 'Invalid username or password');
      return;
    }

    // Check if account is locked
    if (user.isLocked()) {
      unauthorizedResponse(res, 'Account is locked. Please try again later or contact administrator.');
      return;
    }

    // Validate password
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      // Increment login attempts
      await user.incrementLoginAttempts();
      unauthorizedResponse(res, 'Invalid username or password');
      return;
    }

    // Reset login attempts on successful login
    if (user.loginAttempts > 0) {
      await user.resetLoginAttempts();
    }

    // Get user permissions
    const permissions =
      (user as any).role?.permissions?.map((p: any) => p.code) || [];

    // Generate JWT token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: (user as any).role?.name || 'unknown',
      roleId: user.roleId,
    };

    const token = jwt.sign(tokenPayload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    } as any);

    // Generate refresh token (longer expiry)
    const refreshToken = jwt.sign(
      { id: user.id, type: 'refresh' },
      jwtConfig.secret,
      { expiresIn: '30d' } as any
    );

    // Update last login time
    await user.update({ lastLoginAt: new Date() });

    // Return response
    successResponse(
      res,
      'Login successful',
      {
        token,
        refreshToken,
        expiresIn: jwtConfig.expiresIn,
        user: {
          id: user.id,
          username: user.username,
          role: (user as any).role?.name,
          permissions,
        },
      },
      200
    );
  } catch (error) {
    console.error('Login error:', error);
    errorResponse(res, error);
  }
}

export async function logout(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // In a stateless JWT setup, logout is handled client-side
    // Server can maintain a blacklist of tokens if needed
    successResponse(res, 'Logout successful', null, 200);
  } catch (error) {
    console.error('Logout error:', error);
    errorResponse(res, error);
  }
}

export async function refreshToken(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { refreshToken } = req.body as RefreshTokenRequest;

    if (!refreshToken) {
      badRequestResponse(res, 'Refresh token is required');
      return;
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, jwtConfig.secret) as {
      id: number;
      type: string;
    };

    if (decoded.type !== 'refresh') {
      unauthorizedResponse(res, 'Invalid refresh token');
      return;
    }

    // Find user
    const user = await User.findByPk(decoded.id, {
      include: [
        {
          model: Role,
          as: 'role',
        },
      ],
    });

    if (!user || user.status === 'locked') {
      unauthorizedResponse(res, 'User not found or account locked');
      return;
    }

    // Generate new access token
    const tokenPayload = {
      id: user.id,
      username: user.username,
      role: (user as any).role?.name || 'unknown',
      roleId: user.roleId,
    };

    const newToken = jwt.sign(tokenPayload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    } as any);

    successResponse(
      res,
      'Token refreshed successfully',
      {
        token: newToken,
        expiresIn: jwtConfig.expiresIn,
      },
      200
    );
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      unauthorizedResponse(res, 'Refresh token has expired');
    } else {
      unauthorizedResponse(res, 'Invalid refresh token');
    }
  }
}

export async function changePassword(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { oldPassword, newPassword } = req.body as ChangePasswordRequest;
    const userId = (req as any).user?.id;

    if (!userId) {
      unauthorizedResponse(res, 'Authentication required');
      return;
    }

    if (!oldPassword || !newPassword) {
      badRequestResponse(res, 'Old password and new password are required');
      return;
    }

    if (newPassword.length < 6) {
      badRequestResponse(res, 'New password must be at least 6 characters');
      return;
    }

    // Find user
    const user = await User.findByPk(userId);

    if (!user) {
      unauthorizedResponse(res, 'User not found');
      return;
    }

    // Validate old password
    const isOldPasswordValid = await user.validatePassword(oldPassword);
    if (!isOldPasswordValid) {
      badRequestResponse(res, 'Invalid old password');
      return;
    }

    // Update password (will be hashed by model hook)
    (user as any).password = newPassword;
    await user.save();

    successResponse(res, 'Password changed successfully', null, 200);
  } catch (error) {
    console.error('Change password error:', error);
    errorResponse(res, error);
  }
}

export async function getProfile(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      unauthorizedResponse(res, 'Authentication required');
      return;
    }

    const user = await User.findByPk(userId, {
      include: [
        {
          model: Role,
          as: 'role',
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['code', 'description'],
            },
          ],
        },
      ],
      attributes: { exclude: ['password_hash'] },
    });

    if (!user) {
      unauthorizedResponse(res, 'User not found');
      return;
    }

    successResponse(res, 'Profile retrieved successfully', user, 200);
  } catch (error) {
    console.error('Get profile error:', error);
    errorResponse(res, error);
  }
}

export async function updateProfile(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = (req as any).user?.id;
    const { email, phone } = req.body;

    if (!userId) {
      unauthorizedResponse(res, 'Authentication required');
      return;
    }

    // Find user
    const user = await User.findByPk(userId);

    if (!user) {
      unauthorizedResponse(res, 'User not found');
      return;
    }

    // Update fields
    const updates: any = {};
    if (email !== undefined) updates.email = email;
    if (phone !== undefined) updates.phone = phone;

    await user.update(updates);

    successResponse(res, 'Profile updated successfully', null, 200);
  } catch (error) {
    console.error('Update profile error:', error);
    errorResponse(res, error);
  }
}

// ==================== 微信登录 ====================

interface WechatLoginRequest {
  code: string;
}

interface WechatAccessTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  openid: string;
  scope: string;
  unionid?: string;
}

interface WechatUserInfo {
  openid: string;
  nickname: string;
  sex: number;
  province: string;
  city: string;
  country: string;
  headimgurl: string;
  unionid?: string;
}

/**
 * 微信小程序/公众号登录
 * POST /api/v1/auth/wechat-login
 *
 * 流程：
 * 1. 前端通过微信 SDK 获取 code
 * 2. 后端用 code 换取 openid 和 access_token
 * 3. 根据 openid 查找或创建用户
 * 4. 返回 JWT token
 */
export async function wechatLogin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { code } = req.body as WechatLoginRequest;

    if (!code) {
      badRequestResponse(res, '微信授权码(code)不能为空');
      return;
    }

    // 开发/演示模式：支持 mock code
    if (code.startsWith('mock_wechat_code_')) {
      await handleMockWechatLogin(code, res);
      return;
    }

    // 正式环境：调用微信 API 换取 openid
    const appId = process.env.WECHAT_APPID || '';
    const appSecret = process.env.WECHAT_APPSECRET || '';

    if (!appId || !appSecret) {
      // 未配置微信参数，走 mock 模式
      console.warn('[WechatLogin] 微信 AppID/AppSecret 未配置，使用 mock 模式');
      await handleMockWechatLogin(code, res);
      return;
    }

    // 调用微信 OAuth2 API 换取 access_token 和 openid
    const tokenUrl =
      `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${code}&grant_type=authorization_code`;

    const tokenResponse = await fetch(tokenUrl);
    const tokenData: WechatAccessTokenResponse & { errcode?: number; errmsg?: string } =
      await tokenResponse.json();

    if (tokenData.errcode) {
      console.error('[WechatLogin] 微信API错误:', tokenData.errmsg);
      errorResponse(res, `微信授权失败: ${tokenData.errmsg}`);
      return;
    }

    const { openid, unionid } = tokenData;

    // 根据 openid 查找或创建用户
    const loginData = await findOrCreateWechatUser(openid, unionid);

    successResponse(res, '微信登录成功', loginData, 200);
  } catch (error) {
    console.error('[WechatLogin] 登录异常:', error);
    errorResponse(res, error);
  }
}

/**
 * Mock 微信登录（开发/演示模式）
 * 生成模拟的 openid，创建或查找对应用户
 */
async function handleMockWechatLogin(
  code: string,
  res: Response
): Promise<void> {
  // 使用 code 的 hash 作为模拟 openid
  const mockOpenId = 'mock_openid_' + simpleHash(code);

  const loginData = await findOrCreateWechatUser(mockOpenId);

  successResponse(res, '微信登录成功（演示模式）', loginData, 200);
}

/**
 * 根据 openid 查找已有用户，或创建新用户
 */
async function findOrCreateWechatUser(
  openid: string,
  unionid?: string
): Promise<{
  token: string;
  refreshToken: string;
  expiresIn: string | number;
  user: {
    id: number;
    username: string;
    role: string | null;
    permissions: string[];
  };
}> {
  // 查找是否已有绑定此 openid 的用户
  let user = await User.findOne({
    where: { wechatOpenId: openid },
    include: [
      {
        model: Role,
        as: 'role',
        include: [
          {
            model: Permission,
            as: 'permissions',
            attributes: ['code'],
          },
        ],
      },
    ],
  });

  if (!user) {
    // 创建新用户（默认角色为 coach，后续管理员可在后台设置）
    const defaultRole = await Role.findOne({ where: { name: 'coach' } });

    // 生成唯一用户名
    const username = `wx_${openid.substring(0, 12)}`;

    user = await User.create({
      username,
      password_hash: '', // 微信用户无密码
      wechatOpenId: openid,
      wechatUnionId: unionid || null,
      roleId: defaultRole?.id || 2, // 默认 coach
      status: 'active',
    } as any);

    // 重新查询以加载关联数据
    user = await User.findOne({
      where: { id: user.id },
      include: [
        {
          model: Role,
          as: 'role',
          include: [
            {
              model: Permission,
              as: 'permissions',
              attributes: ['code'],
            },
          ],
        },
      ],
    });
  }

  const permissions =
    (user as any)?.role?.permissions?.map((p: any) => p.code) || [];

  // 生成 JWT token
  const tokenPayload = {
    id: user!.id,
    username: user!.username,
    role: (user as any)?.role?.name || 'unknown',
    roleId: user!.roleId,
  };

  const token = jwt.sign(tokenPayload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn,
  } as any);

  const refreshToken = jwt.sign(
    { id: user!.id, type: 'refresh' },
    jwtConfig.secret,
    { expiresIn: '30d' } as any
  );

  // 更新最后登录时间
  await user!.update({ lastLoginAt: new Date() });

  return {
    token,
    refreshToken,
    expiresIn: jwtConfig.expiresIn,
    user: {
      id: user!.id,
      username: user!.username,
      role: (user as any)?.role?.name || null,
      permissions,
    },
  };
}

/** 简单的字符串 hash（用于 mock） */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}
