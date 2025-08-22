// src/controllers/auth.controller.js
import bcrypt from "bcryptjs";
import { supabase } from "../config/supabase.js";
import { signAccessToken, generateRandomToken } from "../utils/token.js";
import dotenv from "dotenv";

dotenv.config();

const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7);

export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const { data: exists, error: existsError } = await supabase
      .from("users")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (existsError) return res.status(500).json({ message: "Database error" });
    if (exists) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({ email: normalizedEmail, password: hashed, name })
      .select("id, email, name")
      .maybeSingle();

    if (insertError) return res.status(500).json({ message: "User creation failed" });

    return res.status(201).json({ message: "User created", user: newUser });
  } catch (err) {
    return res.status(500).json({ message: "Internal server error" });
  }
};
