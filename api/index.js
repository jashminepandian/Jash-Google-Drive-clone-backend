// src/index.js

const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const cors = require("cors");
const cookieParser = require("cookie-parser");
const passport = require("passport");
const { PrismaClient } = require("./generated/prisma");

const prisma = new PrismaClient();

// Import route modules
const authRoutes = require("./routes/auth.routes");
const protectedRoutes = require("./routes/protected.routes");
const fileRoutes = require("./routes/files");
const folderRoutes = require("./routes/folders");
const searchRoutes = require("./routes/search");

require("./config/passport"); // passport strategies

const app = express();

// Middlewares
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*", // fallback for Render
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

// Attach Prisma client to each request
app.use((req, _res, next) => {
  req.prisma = prisma;
  next();
});

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api", searchRoutes);

// Test route
app.get("/api/permissions", async (req, res) => {
  try {
    const permissions = await req.prisma.permissions.findMany();
    res.json(permissions);
  } catch (error) {
    console.error("Failed to fetch permissions:", error);
    res.status(500).json({ error: "Database fetch failed" });
  }
});

// Root route
app.get("/", (_req, res) => {
  res.send("✅ Backend is live and running on Render!");
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal Server Error" });
});

// ✅ Start the server (important for Render!)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
