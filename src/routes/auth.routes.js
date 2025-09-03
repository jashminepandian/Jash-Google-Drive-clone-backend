// src/routes/auth.routes.js
const express = require('express');
const passport = require('passport');
const { login, signup, refresh, logout } = require('../controllers/auth.controller.js');
const { googleCallbackHandler } = require('../controllers/google.controller.js');

const router = express.Router();

console.log("Auth routes loaded");

// Auth endpoints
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
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth/failure` }),
  googleCallbackHandler
);

module.exports = router;
