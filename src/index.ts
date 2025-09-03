import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());

// Example logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

// Health check route
app.get("/", (req: Request, res: Response) => {
  res.send("🚀 Cloud storage backend is running!");
});

// Example upload endpoint (replace with real logic)
app.post("/upload", (req: Request, res: Response) => {
  res.json({ message: "File uploaded successfully" });
});

// Example fetch files route
app.get("/files", (req: Request, res: Response) => {
  res.json([{ id: 1, name: "example.txt", size: "1KB" }]);
});

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("❌ Error:", err.message);
  res.status(500).json({ error: err.message });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
