import express from "express";
import { prisma } from "../config/prisma.js";

const router = express.Router();

router.get("/db", async (req, res) => {
  try {
    const users = await prisma.user.count();
    const boards = await prisma.board.count();

    res.status(200).json({
      success: true,
      message: "Neon database connected successfully",
      data: {
        users,
        boards,
      },
    });
  } catch (error) {
    console.error("Database test failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

export default router;
