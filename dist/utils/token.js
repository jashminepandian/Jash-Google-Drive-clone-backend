"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.verifyAccessToken = verifyAccessToken;
exports.generateRandomToken = generateRandomToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
if (!process.env.JWT_SECRET) {
    throw new Error('Missing JWT_SECRET in environment variables');
}
const JWT_SECRET = process.env.JWT_SECRET;
// Cast the environment string to StringValue explicitly:
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
function signAccessToken(payload, expiresIn = JWT_EXPIRES_IN) {
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn });
}
function verifyAccessToken(token) {
    try {
        return jsonwebtoken_1.default.verify(token, JWT_SECRET);
    }
    catch {
        return null;
    }
}
function generateRandomToken() {
    return crypto_1.default.randomBytes(64).toString('hex');
}
//# sourceMappingURL=token.js.map