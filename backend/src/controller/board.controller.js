import { getAuth } from "@clerk/express";
import { prisma } from "../config/prisma.js";

export const createBoard = async (req, res) => {
  try {
    // Get authenticated Clerk user
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    // Get board details
    const { title, nodes, edges } = req.body;

    // Validate request
    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return res.status(400).json({
        success: false,
        message: "Nodes and edges must be arrays.",
      });
    }

    // Ensure the user exists in our database
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { id: userId },
    });

    // Create board
    const board = await prisma.board.create({
      data: {
        title: title?.trim() || "Untitled Board",
        nodes,
        edges,
        userId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Board created successfully",
      data: board,
    });
  } catch (error) {
    console.error("Create board error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create board.",
    });
  }
};


export const getBoards = async (req, res) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const boards = await prisma.board.findMany({
      where: {
        userId,
      },
      orderBy: {
        updatedAt: "desc",
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      count: boards.length,
      data: boards,
    });
  } catch (error) {
    console.error("Get boards error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch boards.",
    });
  }
};


export const getBoardById = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const board = await prisma.board.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: board,
    });
  } catch (error) {
    console.error("Get board error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch board.",
    });
  }
};


export const updateBoard = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;
    const { title, nodes, edges } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    // Validate the supplied fields
    if (title === undefined && nodes === undefined && edges === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Title must be a non-empty string.",
      });
    }

    if (nodes !== undefined && !Array.isArray(nodes)) {
      return res.status(400).json({
        success: false,
        message: "Nodes must be an array.",
      });
    }

    if (edges !== undefined && !Array.isArray(edges)) {
      return res.status(400).json({
        success: false,
        message: "Edges must be an array.",
      });
    }

    // Check board ownership
    const existingBoard = await prisma.board.findFirst({
      where: { id, userId },
    });

    if (!existingBoard) {
      return res.status(404).json({
        success: false,
        message: "Board not found.",
      });
    }

    // Update only the supplied fields
    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (nodes !== undefined) updateData.nodes = nodes;
    if (edges !== undefined) updateData.edges = edges;

    const board = await prisma.board.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      success: true,
      message: "Board updated successfully.",
      data: board,
    });
  } catch (error) {
    console.error("Update board error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update board.",
    });
  }
};



export const deleteBoard = async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in.",
      });
    }

    const board = await prisma.board.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found.",
      });
    }

    await prisma.board.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Board deleted successfully.",
    });
  } catch (error) {
    console.error("Delete board error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete board.",
    });
  }
};
