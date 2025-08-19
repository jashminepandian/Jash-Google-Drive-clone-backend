"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const dotenv_1 = __importDefault(require("dotenv"));
const user_model_1 = __importDefault(require("../models/user.model"));
dotenv_1.default.config();
passport_1.default.serializeUser((user, done) => {
    done(null, user.id);
});
passport_1.default.deserializeUser(async (id, done) => {
    try {
        const user = (await user_model_1.default.findById(id));
        if (!user)
            return done(null, null);
        const safeUser = {
            id: user.id,
            googleId: user.googleId,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
        };
        done(null, safeUser);
    }
    catch (err) {
        done(err, null);
    }
});
passport_1.default.use(new passport_google_oauth20_1.Strategy({
    clientID: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    callbackURL: process.env.GOOGLE_CALLBACK_URL || "",
}, async (accessToken, refreshToken, profile, done) => {
    try {
        if (!profile.id)
            return done(null, false);
        let user = (await user_model_1.default.findOne({ googleId: profile.id }));
        if (!user) {
            user = (await user_model_1.default.create({
                googleId: profile.id,
                name: profile.displayName,
                email: profile.emails?.[0]?.value || "",
                avatar: profile.photos?.[0]?.value || "",
            }));
        }
        const safeUser = {
            id: user.id,
            googleId: user.googleId,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
        };
        return done(null, safeUser);
    }
    catch (err) {
        return done(err, false);
    }
}));
exports.default = passport_1.default;
//# sourceMappingURL=passport.js.map