import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { StringValue } from 'ms';

if (!process.env.JWT_SECRET) {
  throw new Error('Missing JWT_SECRET in environment variables');
}

const JWT_SECRET = process.env.JWT_SECRET;

// Cast the environment string to StringValue explicitly:
const JWT_EXPIRES_IN: number | StringValue = process.env.JWT_EXPIRES_IN as unknown as StringValue || '15m';

interface JwtPayload {
  userId: string;
  email?: string;
}

export function signAccessToken(payload: JwtPayload, expiresIn: number | StringValue = JWT_EXPIRES_IN) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyAccessToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function generateRandomToken() {
  return crypto.randomBytes(64).toString('hex');
}
