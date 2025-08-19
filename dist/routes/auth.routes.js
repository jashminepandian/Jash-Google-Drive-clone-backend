"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const passport_1 = __importDefault(require("passport"));
const auth_controller_1 = require("../controllers/auth.controller");
const google_controller_1 = require("../controllers/google.controller");
const router = express_1.default.Router();
console.log("Auth routes loaded");
router.post('/register', auth_controller_1.signup);
router.post('/signup', auth_controller_1.signup);
router.post('/login', auth_controller_1.login);
router.post('/refresh', auth_controller_1.refresh);
router.post('/logout', auth_controller_1.logout);
// Test route
router.get('/test', (req, res) => {
    res.send('Auth test route is working');
});
// Google OAuth
router.get('/google', passport_1.default.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback', passport_1.default.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth/failure` }), google_controller_1.googleCallbackHandler);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map