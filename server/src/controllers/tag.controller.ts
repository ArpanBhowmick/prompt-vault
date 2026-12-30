import { Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client";
import { deleteTagDb, findCustomTagByIdDb, getTagsDb } from "../db/tag.db";
import { createTagService, updateTagService } from "../services/tag.service";

// Retrieve predefined tags and the user's custom tags
export const getTags = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Fetch tags for the user
    const tags = await getTagsDb(userId);

    return res.status(200).json({ tags });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Create a custom tag or reuse an existing tag
export const createTag = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
const { name } = req.body;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    

    // Validate tag name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Tag name is required",
      });
    }

    const tagName = name.trim();

    if (tagName.length > 25) {
      return res.status(400).json({
        message: "Tag name must be 25 characters or fewer",
      });
    }

    // Create or reuse a tag
    const tag = await createTagService({ userId,  tagName });

    return res.status(200).json({ tag });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const updateTag = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { name } = req.body;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate tag ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid tag ID",
      });
    }

    const tagId = id.trim();

    // Validate tag name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Tag name is required",
      });
    }

    const tagName = name.trim();

    if (tagName.length > 25) {
      return res.status(400).json({
        message: "Tag name must be 25 characters or fewer",
      });
    }

    // Update the tag
    const result = await updateTagService({ tagId, userId, tagName });

    // Map service status to HTTP response
    if (result.status === "not_found") {
      return res.status(404).json({
        message: "Tag not found",
      });
    }

    if (result.status === "conflict") {
      return res.status(409).json({
        message: "Tag name already exists",
      });
    }

    return res.status(200).json({ tag: result.tag });
  } catch (error) {
    // Handle duplicate name errors
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Tag name already exists",
      });
    }

    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Delete a custom tag belonging to the authenticated user
export const deleteTag = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate tag ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid tag ID",
      });
    }

    const tagId = id.trim();

    // Check ownership and custom tag
    const existingTag = await findCustomTagByIdDb(tagId, userId);

    // Report missing tag
    if (!existingTag) {
      return res.status(404).json({
        message: "Tag not found",
      });
    }

    // Delete the custom tag
    await deleteTagDb(tagId, userId);

    return res.status(200).json({
      message: "Tag deleted successfully",
    });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
