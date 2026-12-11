import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

// Retrieve predefined tags and the user's custom tags
export const getTags = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const tags = await prisma.tag.findMany({
      where: {
        OR: [
          { isPredefined: true },
          {
            promptTags: {
              some: {
                prompt: { userId },
              },
            },
          },
        ],
      },
      orderBy: { name: "asc" },
    });

    return res.status(200).json({ tags });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Create a custom tag or reuse an existing tag
export const createTag = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Tag name is required",
      });
    }

    const tagName = name.trim();

    const tag = await prisma.tag.upsert({
      where: { name: tagName },
      update: {},
      create: {
        name: tagName,
        isPredefined: false,
      },
    });

    return res.status(200).json({ tag });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
