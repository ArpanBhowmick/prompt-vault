import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

// Retrieve predefined categories and the user's custom categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const categories = await prisma.category.findMany({
      where: {
        OR: [
          { isPredefined: true },
          {
            promptCategories: {
              some: {
                prompt: { userId },
              },
            },
          },
        ],
      },
      orderBy: { name: "asc" },
    });

    return res.status(200).json({ categories });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Create a custom category or reuse an existing category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const categoryName = name.trim();

    const category = await prisma.category.upsert({
      where: { name: categoryName },
      update: {},
      create: {
        name: categoryName,
        isPredefined: false,
      },
    });

    return res.status(200).json({ category });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};