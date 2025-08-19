"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleCallbackHandler = void 0;
const token_1 = require("../utils/token");
const googleCallbackHandler = (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Google authentication failed' });
    }
    const user = req.user;
    // Generate JWT token
    const accessToken = (0, token_1.signAccessToken)({ userId: user.id, email: user.email });
    // You can send JSON response
    return res.json({ accessToken, user });
    // Or redirect to frontend with token as query param or cookie (optional)
    // res.redirect(`${process.env.FRONTEND_URL}/?token=${accessToken}`);
};
exports.googleCallbackHandler = googleCallbackHandler;
//# sourceMappingURL=google.controller.js.map