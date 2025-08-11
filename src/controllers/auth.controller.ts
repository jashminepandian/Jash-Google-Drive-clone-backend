// src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/supabase';
import { signAccessToken, generateRandomToken } from '../utils/token';
import dotenv from 'dotenv';

dotenv.config();

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7);

// Define a type for request bodies to avoid TS errors
interface SignupBody {
  name?: string;
  email: string;
  password: string;
}

interface LoginBody {
  email: string;
  password: string;
}

export const signup = async (req: Request<{}, {}, SignupBody>, res: Response) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email & password required' });

  // Check if user exists
  const { data: exists } = await supabase.from('users').select('id').eq('email', email).maybeSingle();
  if (exists) return res.status(400).json({ message: 'User already exists' });

  const hashed = await bcrypt.hash(password, 10);
  const { data, error } = await supabase
    .from('users')
    .insert({ email, password: hashed, name })
    .select('id,email,name')
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  return res.status(201).json({ message: 'User created', user: data });
};

export const login = async (req: Request<{}, {}, LoginBody>, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email & password required' });

  const { data: user } = await supabase.from('users').select('*').eq('email', email).maybeSingle();
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: 'Invalid credentials' });

  const accessToken = signAccessToken({ userId: user.id, email: user.email });

  // Create refresh token row and set cookie
  const rawRefresh = generateRandomToken();
  const hashedRefresh = await bcrypt.hash(rawRefresh, 10);

  const { data: rtRow, error: rtError } = await supabase
    .from('refresh_tokens')
    .insert({ user_id: user.id, token: hashedRefresh })
    .select('id')
    .maybeSingle();

  if (rtError || !rtRow) return res.status(500).json({ message: 'Cannot create refresh token' });

  const cookieValue = `${rtRow.id}:${rawRefresh}`;
  res.cookie(REFRESH_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });

  return res.json({ accessToken, user: { id: user.id, email: user.email, name: user.name } });
};

export const refresh = async (req: Request, res: Response) => {
  const cookie = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!cookie) return res.status(401).json({ message: 'No refresh token' });

  const [id, raw] = cookie.split(':');
  if (!id || !raw) return res.status(401).json({ message: 'Invalid refresh token format' });

  const { data: row } = await supabase.from('refresh_tokens').select('*').eq('id', id).maybeSingle();
  if (!row) return res.status(401).json({ message: 'Refresh token not found' });

  const match = await bcrypt.compare(raw, row.token);
  if (!match) return res.status(401).json({ message: 'Invalid refresh token' });

  const { data: user } = await supabase.from('users').select('id,email,name').eq('id', row.user_id).maybeSingle();
  if (!user) return res.status(500).json({ message: 'User not found for refresh token' });

  const accessToken = signAccessToken({ userId: user.id, email: user.email });

  // Rotate refresh token
  const newRaw = generateRandomToken();
  const newHashed = await bcrypt.hash(newRaw, 10);
  await supabase.from('refresh_tokens').update({ token: newHashed }).eq('id', id);

  const cookieValue = `${id}:${newRaw}`;
  res.cookie(REFRESH_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });

  return res.json({ accessToken });
};

export const logout = async (req: Request, res: Response) => {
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
};
