import { Request, Response } from 'express';
import { signAccessToken } from '../utils/token';

export const googleCallbackHandler = (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Google authentication failed' });
  }

  const user = req.user as any;

  // Generate JWT token
  const accessToken = signAccessToken({ userId: user.id, email: user.email });

  // You can send JSON response
  return res.json({ accessToken, user });

  // Or redirect to frontend with token as query param or cookie (optional)
  // res.redirect(`${process.env.FRONTEND_URL}/?token=${accessToken}`);
};
