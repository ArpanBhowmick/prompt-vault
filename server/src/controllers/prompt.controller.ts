import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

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

    const prompts = await prisma.prompt.findMany({
      where: { userId },
      include: {
        promptTags: {
          include: { tag: true },
        },
        promptCategories: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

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

    // Remove duplicate IDs
    const uniqueTagIds = [...new Set<string>(tagIds)];
    const uniqueCategoryIds = [...new Set<string>(categoryIds)];

    // Check whether selected tags and categories exist
    const [tagCount, categoryCount] = await Promise.all([
      prisma.tag.count({
        where: { id: { in: uniqueTagIds } },
      }),
      prisma.category.count({
        where: { id: { in: uniqueCategoryIds } },
      }),
    ]);

    if (
      tagCount !== uniqueTagIds.length ||
      categoryCount !== uniqueCategoryIds.length
    ) {
      return res.status(400).json({
        message: "Invalid tags or categories selected",
      });
    }

    // Create the prompt and its relationships
    const prompt = await prisma.prompt.create({
      data: {
        userId,
        title: title.trim(),
        description: description.trim(),
        content,

        promptTags: {
          create: uniqueTagIds.map((tagId) => ({
            tagId,
          })),
        },

        promptCategories: {
          create: uniqueCategoryIds.map((categoryId) => ({
            categoryId,
          })),
        },
      },
      include: {
        promptTags: {
          include: { tag: true },
        },
        promptCategories: {
          include: { category: true },
        },
      },
    });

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
    const prompt = await prisma.prompt.findUnique({
      where: {
        id: promptId,
        userId,
      },
      include: {
        promptTags: {
          include: { tag: true },
        },
        promptCategories: {
          include: { category: true },
        },
      },
    });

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
    const existingPrompt = await prisma.prompt.findUnique({
      where: { id: promptId, userId },
    });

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
      if (
        value !== undefined &&
        (typeof value !== "string" || !value.trim())
      ) {
        return res.status(400).json({
          message: `Invalid ${name}`,
        });
      }
    }

    // Validate provided tag and category IDs
    if (
      tagIds !== undefined &&
      (
        !Array.isArray(tagIds) ||
        !tagIds.every((id) => typeof id === "string" && id.trim())
      )
    ) {
      return res.status(400).json({
        message: "Invalid tags",
      });
    }

    if (
      categoryIds !== undefined &&
      (
        !Array.isArray(categoryIds) ||
        categoryIds.length === 0 ||
        !categoryIds.every((id) => typeof id === "string" && id.trim())
      )
    ) {
      return res.status(400).json({
        message: "At least one valid category is required",
      });
    }

    // Remove duplicate IDs
    const uniqueTagIds =
      tagIds !== undefined ? [...new Set<string>(tagIds)] : undefined;

    const uniqueCategoryIds =
      categoryIds !== undefined
        ? [...new Set<string>(categoryIds)]
        : undefined;

    // Verify selected tags and categories exist
    const [tagCount, categoryCount] = await Promise.all([
      uniqueTagIds !== undefined
        ? prisma.tag.count({
            where: { id: { in: uniqueTagIds } },
          })
        : 0,

      uniqueCategoryIds !== undefined
        ? prisma.category.count({
            where: { id: { in: uniqueCategoryIds } },
          })
        : 0,
    ]);

    if (
      tagCount !== (uniqueTagIds?.length ?? 0) ||
      categoryCount !== (uniqueCategoryIds?.length ?? 0)
    ) {
      return res.status(400).json({
        message: "Invalid tags or categories selected",
      });
    }

    // Update provided fields and relationships
    const prompt = await prisma.prompt.update({
      where: { id: promptId, userId },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && {
          description: description.trim(),
        }),
        ...(content !== undefined && { content }),

        ...(uniqueTagIds !== undefined && {
          promptTags: {
            deleteMany: {},
            create: uniqueTagIds.map((tagId) => ({ tagId })),
          },
        }),

        ...(uniqueCategoryIds !== undefined && {
          promptCategories: {
            deleteMany: {},
            create: uniqueCategoryIds.map((categoryId) => ({
              categoryId,
            })),
          },
        }),
      },
      include: {
        promptTags: {
          include: { tag: true },
        },
        promptCategories: {
          include: { category: true },
        },
      },
    });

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
    const existingPrompt = await prisma.prompt.findUnique({
      where: {
        id: promptId,
        userId,
      },
    });

    if (!existingPrompt) {
      return res.status(404).json({
        message: "Prompt not found",
      });
    }

    // Delete the prompt
    await prisma.prompt.delete({
      where: {
        id: promptId,
        userId,
      },
    });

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



// search prompts by title or description for the authenticated user


