import passport from "passport";
import { Strategy as GoogleStrategy, Profile, VerifyCallback } from "passport-google-oauth20";
import dotenv from "dotenv";
import User from "../models/user.model";
import { Document } from "mongoose";

dotenv.config();

// User document shape in Mongo
interface IUserDocument extends Document {
  googleId: string;
  name: string;
  email: string;
  avatar?: string;
}

// What goes into req.user
interface IUser extends Express.User {
  id: string;
  googleId?: string;
  name?: string;
  email?: string;
  avatar?: string;
}

passport.serializeUser((user: IUser, done: (err: any, id?: string) => void) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done: (err: any, user?: IUser | null) => void) => {
  try {
    const user = (await User.findById(id)) as IUserDocument | null;
    if (!user) return done(null, null);

    const safeUser: IUser = {
      id: user.id,
      googleId: user.googleId,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    };

    done(null, safeUser);
  } catch (err) {
    done(err as Error, null);
  }
});

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      callbackURL: process.env.GOOGLE_CALLBACK_URL || "",
    },
    async (
      accessToken: string,
      refreshToken: string,
      profile: Profile,
      done: VerifyCallback
    ) => {
      try {
        if (!profile.id) return done(null, false);

        let user = (await User.findOne({ googleId: profile.id })) as IUserDocument | null;

        if (!user) {
          user = (await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails?.[0]?.value || "",
            avatar: profile.photos?.[0]?.value || "",
          })) as IUserDocument;
        }

        const safeUser: IUser = {
          id: user.id,
          googleId: user.googleId,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        };

        return done(null, safeUser);
      } catch (err) {
        return done(err as Error, false);
      }
    }
  )
);

export default passport;
