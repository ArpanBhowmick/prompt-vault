import { Request, Response } from "express";
import {
  deletePromptDb,
  filterPromptsDb,
  findOwnedPromptDb,
  getPromptByIdDb,
  getPromptsDb,
  searchFilterPromptsDb,
  searchPromptsDb,
} from "../db/prompt.db";
import {
  createPromptService,
  updatePromptService,
} from "../services/prompt.service";

// Retrieve all prompts belonging to the authenticated user
export const getPrompts = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const prompts = await getPromptsDb(userId);

    return res.status(200).json({ prompts });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Create a new prompt with tags and categories
export const createPrompt = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { title, description, content, tagIds = [], categoryIds } = req.body;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate mandatory prompt fields
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and content are required",
      });
    }

    // Validate category IDs
    if (
      !Array.isArray(categoryIds) ||
      categoryIds.length === 0 ||
      !categoryIds.every((id) => typeof id === "string" && id.trim())
    ) {
      return res.status(400).json({
        message: "At least one valid category is required",
      });
    }

    // Validate tag IDs
    if (
      !Array.isArray(tagIds) ||
      !tagIds.every((id) => typeof id === "string" && id.trim())
    ) {
      return res.status(400).json({
        message: "Invalid tags",
      });
    }

    // Create prompt through the service layer
    const prompt = await createPromptService({
      userId,
      title,
      description,
      content,
      tagIds,
      categoryIds,
    });

    // Reject invalid tag or category selections
    if (!prompt) {
      return res.status(400).json({
        message: "Invalid tags or categories selected",
      });
    }

    return res.status(201).json({
      message: "Prompt created successfully",
      prompt,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Retrieve a single prompt belonging to the authenticated user
export const getPromptById = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const id = req.params.id;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate prompt ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid prompt ID",
      });
    }

    const promptId = id.trim();

    // Retrieve the prompt and its relationships
    const prompt = await getPromptByIdDb(promptId, userId);

    if (!prompt) {
      return res.status(404).json({
        message: "Prompt not found",
      });
    }

    return res.status(200).json({ prompt });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Update an existing prompt belonging to the authenticated user
export const updatePrompt = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { title, description, content, tagIds, categoryIds } = req.body;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate prompt ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid prompt ID",
      });
    }

    const promptId = id.trim();

    // Check prompt existence and ownership
    const existingPrompt = await findOwnedPromptDb(promptId, userId);

    if (!existingPrompt) {
      return res.status(404).json({
        message: "Prompt not found",
      });
    }

    // Check whether any update fields are provided
    const fields = [title, description, content, tagIds, categoryIds];

    if (fields.every((field) => field === undefined)) {
      return res.status(400).json({
        message: "No fields provided to update",
      });
    }

    // Validate provided text fields
    const textFields = { title, description, content };

    for (const [name, value] of Object.entries(textFields)) {
      if (value !== undefined && (typeof value !== "string" || !value.trim())) {
        return res.status(400).json({
          message: `Invalid ${name}`,
        });
      }
    }

    // Validate provided tag and category IDs
    if (
      tagIds !== undefined &&
      (!Array.isArray(tagIds) ||
        !tagIds.every((id) => typeof id === "string" && id.trim()))
    ) {
      return res.status(400).json({
        message: "Invalid tags",
      });
    }

    if (
      categoryIds !== undefined &&
      (!Array.isArray(categoryIds) ||
        categoryIds.length === 0 ||
        !categoryIds.every((id) => typeof id === "string" && id.trim()))
    ) {
      return res.status(400).json({
        message: "At least one valid category is required",
      });
    }

    // Update provided fields and relationships
    const prompt = await updatePromptService({
      promptId,
      userId,
      title,
      description,
      content,
      tagIds,
      categoryIds,
    });

    // Reject invalid tag or category selections
    if (!prompt) {
      return res.status(400).json({
        message: "Invalid tags or categories selected",
      });
    }

    return res.status(200).json({
      message: "Prompt updated successfully",
      prompt,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// delete prompt belongs to teh authenticated user
export const deletePrompt = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate prompt ID
    if (typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        message: "Invalid prompt ID",
      });
    }

    const promptId = id.trim();

    // Check prompt existence and ownership
    const existingPrompt = await findOwnedPromptDb(promptId, userId);

    if (!existingPrompt) {
      return res.status(404).json({
        message: "Prompt not found",
      });
    }

    // Delete the prompt
    await deletePromptDb(promptId, userId);

    return res.status(200).json({
      message: "Prompt deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Search prompts by keyword for the authenticated user
export const searchPrompts = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { search } = req.query;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate search keyword
    if (typeof search !== "string" || !search.trim()) {
      return res.status(400).json({
        message: "Search keyword is required",
      });
    }

    const searchTerm = search.trim();

    // Retrieve matching prompts for the user
    const prompts = await searchPromptsDb(userId, searchTerm);

    return res.status(200).json({ prompts });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Filter prompts by tag and/or category for the authenticated user
export const filterPrompts = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { tagId, categoryId } = req.query;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate that at least one valid filter parameter is provided
    if (
      (tagId === undefined && categoryId === undefined) ||
      (tagId !== undefined && (typeof tagId !== "string" || !tagId.trim())) ||
      (categoryId !== undefined &&
        (typeof categoryId !== "string" || !categoryId.trim()))
    ) {
      return res.status(400).json({
        message: "Tag ID or category ID is required",
      });
    }

    // Normalize provided filter IDs
    const filterTagId = typeof tagId === "string" ? tagId.trim() : undefined;
    const filterCategoryId =
      typeof categoryId === "string" ? categoryId.trim() : undefined;

    // Retrieve matching prompts for the user
    const prompts = await filterPromptsDb(
      userId,
      filterTagId,
      filterCategoryId
    );

    return res.status(200).json({ prompts });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Search and filter prompts by keyword, tag, and/or category for the authenticated user
export const searchFilterPrompts = async (req: Request, res: Response) => {
  try {
    const userId = req.userId;
    const { search, tagId, categoryId } = req.query;

    // Verify authenticated user
    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    // Validate that at least one valid parameter is provided
    if (
      (search === undefined &&
        tagId === undefined &&
        categoryId === undefined) ||
      (search !== undefined &&
        (typeof search !== "string" || !search.trim())) ||
      (tagId !== undefined && (typeof tagId !== "string" || !tagId.trim())) ||
      (categoryId !== undefined &&
        (typeof categoryId !== "string" || !categoryId.trim()))
    ) {
      return res.status(400).json({
        message: "Search keyword, tag ID, or category ID is required",
      });
    }

    // Normalize provided parameters
    const searchTerm = typeof search === "string" ? search.trim() : undefined;
    const filterTagId = typeof tagId === "string" ? tagId.trim() : undefined;
    const filterCategoryId =
      typeof categoryId === "string" ? categoryId.trim() : undefined;

    // Retrieve matching prompts for the user
    const prompts = await searchFilterPromptsDb(
      userId,
      searchTerm,
      filterTagId,
      filterCategoryId
    );

    return res.status(200).json({ prompts });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
