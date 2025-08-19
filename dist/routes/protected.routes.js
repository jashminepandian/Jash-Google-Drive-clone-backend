"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.get("/protected", auth_middleware_1.authenticateJWT, (req, res) => {
    res.json({
        message: "You have accessed a protected route!",
        user: req.user, // JWT payload
    });
});
exports.default = router;
//# sourceMappingURL=protected.routes.js.map