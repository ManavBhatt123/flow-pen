import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import testRoutes from "./routes/test.routes.js";
import { clerkMiddleware, getAuth } from "@clerk/express";
import boardRoutes from "./routes/board.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "https://flow-pen.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. Postman).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json());

app.use(clerkMiddleware());

app.use("/api/test", testRoutes);
app.use("/api/boards", boardRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Flow Pen API is healthy",
  });
});

app.get("/api/me", (req, res) => {
  const { userId } = getAuth(req);

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please sign in.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    userId,
  });
});

app.listen(PORT, () => {
  console.log(`Flow Pen backend running on port ${PORT}`);
});
