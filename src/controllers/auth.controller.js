// src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/supabase';
import { signAccessToken, generateRandomToken } from '../utils/token';
import dotenv from 'dotenv';

dotenv.config();

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7);

interface SignupBody {
  name?: string;
  email: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

/**
 * Signup Controller
 */
export const signup = async (req: Request<{}, {}, SignupBody>, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email & password required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user exists
    const { data: exists, error: existsError } = await supabase
      .from('users')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (existsError) {
      console.error('Supabase error (check user exists):', existsError);
      return res.status(500).json({ message: 'Database error' });
    }

    if (exists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Insert new user
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({ email: normalizedEmail, password: hashed, name })
      .select('id, email, name')
      .maybeSingle();

    if (insertError) {
      console.error('Supabase error (insert user):', insertError);
      return res.status(500).json({ message: 'User creation failed' });
    }

    return res.status(201).json({ message: 'User created', user: newUser });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Login Controller
 */
export const login = async (req: Request<{}, {}, LoginBody>, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email & password required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Fetch user by email
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, name, password')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (userError) {
      console.error('Supabase error (fetch user):', userError);
      return res.status(500).json({ message: 'Database error' });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Compare passwords
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create access token
    const accessToken = signAccessToken({ userId: user.id, email: user.email });

    // Create refresh token
    const rawRefresh = generateRandomToken();
    const hashedRefresh = await bcrypt.hash(rawRefresh, 10);

    const { data: rtRow, error: rtError } = await supabase
      .from('refresh_tokens')
      .insert({ user_id: user.id, token: hashedRefresh })
      .select('id')
      .maybeSingle();

    if (rtError || !rtRow) {
      console.error('Supabase error (create refresh token):', rtError);
      return res.status(500).json({ message: 'Cannot create refresh token' });
    }

    // Set cookie
    const cookieValue = `${rtRow.id}:${rawRefresh}`;
    res.cookie(REFRESH_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
    });

    return res.json({
      accessToken,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Refresh Token Controller
 */
export const refresh = async (req: Request, res: Response) => {
  try {
    const cookie = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!cookie) return res.status(401).json({ message: 'No refresh token' });

    const [id, raw] = cookie.split(':');
    if (!id || !raw) return res.status(401).json({ message: 'Invalid refresh token format' });

    const { data: row, error: tokenError } = await supabase
      .from('refresh_tokens')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (tokenError || !row) {
      return res.status(401).json({ message: 'Refresh token not found' });
    }

    const match = await bcrypt.compare(raw, row.token);
    if (!match) return res.status(401).json({ message: 'Invalid refresh token' });

    const { data: user } = await supabase
      .from('users')
      .select('id,email,name')
      .eq('id', row.user_id)
      .maybeSingle();

    if (!user) return res.status(500).json({ message: 'User not found for refresh token' });

    const accessToken = signAccessToken({ userId: user.id, email: user.email });

    // Rotate refresh token
    const newRaw = generateRandomToken();
    const newHashed = await bcrypt.hash(newRaw, 10);
    await supabase.from('refresh_tokens').update({ token: newHashed }).eq('id', id);

    res.cookie(REFRESH_COOKIE_NAME, `${id}:${newRaw}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
    });

    return res.json({ accessToken });
  } catch (err) {
    console.error('Refresh error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Logout Controller
 */
export const logout = async (req: Request, res: Response) => {
  try {
    const cookie = req.cookies?.[REFRESH_COOKIE_NAME];
    if (cookie) {
      const [id] = cookie.split(':');
      if (id) {
        await supabase.from('refresh_tokens').delete().eq('id', id);
      }
    } else {
      const auth = req.headers.authorization;
      if (auth?.startsWith('Bearer ')) {
        try {
          const token = auth.split(' ')[1];
          const payload: any = require('jsonwebtoken').verify(token, process.env.JWT_SECRET!);
          if (payload?.userId) {
            await supabase.from('refresh_tokens').delete().eq('user_id', payload.userId);
          }
        } catch {
          // ignore errors
        }
      }
    }

    res.clearCookie(REFRESH_COOKIE_NAME);
    return res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
