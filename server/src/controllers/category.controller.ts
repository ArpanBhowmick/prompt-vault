import { Request, Response } from "express";
import { Prisma } from "../../generated/prisma/client";
import {
  deleteCategoryDb,
  findCustomCategoryByIdDb,
  getCategoriesDb,
} from "../db/category.db";
import { createCategoryService, updateCategoryService } from "../services/category.service";

// Retrieve predefined categories and the user's custom categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Fetch categories for the user
    const categories = await getCategoriesDb(userId);

    return res.status(200).json({ categories });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Create a custom category or reuse an existing category
export const createCategory = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { name } = req.body;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate category name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const categoryName = name.trim();

    if (categoryName.length > 25) {
      return res.status(400).json({
        message: "Category name must be 25 characters or fewer",
      });
    }

    // Create or reuse a category
    const category = await createCategoryService({ userId, categoryName });

    return res.status(200).json({ category });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Update a custom category belonging to the authenticated user
export const updateCategory = async (req: Request, res: Response) => {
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

    // Validate category ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const categoryId = id.trim();

    // Validate category name
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const categoryName = name.trim();

    if (categoryName.length > 25) {
      return res.status(400).json({
        message: "Category name must be 25 characters or fewer",
      });
    }

    // Update the category
    const result = await updateCategoryService({ categoryId, userId, categoryName });

    // Map service status to HTTP response
    if (result.status === "not_found") {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    if (result.status === "conflict") {
      return res.status(409).json({
        message: "Category name already exists",
      });
    }

    return res.status(200).json({ category: result.category });
  } catch (error) {
    // Handle duplicate name errors
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        message: "Category name already exists",
      });
    }

    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Delete a custom category belonging to the authenticated user
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    // Require authentication
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate category ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const categoryId = id.trim();

    // Check ownership and custom category
    const existingCategory = await findCustomCategoryByIdDb(categoryId, userId);

    // Report missing category
    if (!existingCategory) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Delete the custom category
    await deleteCategoryDb(categoryId, userId);

    return res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
