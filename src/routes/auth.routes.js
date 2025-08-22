import express from 'express';
import passport from 'passport';
import { login, signup, refresh, logout } from '../controllers/auth.controller';
import { googleCallbackHandler } from '../controllers/google.controller';

const router = express.Router();

console.log("Auth routes loaded");

router.post('/register', signup);
router.post('/signup', signup);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Test route
router.get('/test', (req, res) => {
  res.send('Auth test route is working');
});

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback', 
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth/failure` }),
  googleCallbackHandler
);

export default router;
