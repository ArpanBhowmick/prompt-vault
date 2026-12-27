import { prisma } from "../lib/prisma";

// Retrieve all prompts belonging to a user
export const getPromptsDb = async (userId: string) => {
  return prisma.prompt.findMany({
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
};


// Count how many of the given tags exist
export const countExistingTagsDb  = async (tagIds: string[]) => {
  return prisma.tag.count({
    where: { id: { in: tagIds } },
  });
};

// Count how many of the given categories exist
export const countExistingCategoriesDb = async (categoryIds: string[]) => {
  return prisma.category.count({
    where: { id: { in: categoryIds } },
  });
};


// Retrieve one owned prompt with its tags and categories
export const getPromptByIdDb = async (promptId: string, userId: string) => {
  return prisma.prompt.findUnique({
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
};

// Find a prompt that belongs to the user
export const findOwnedPromptDb = async (promptId: string, userId: string) => {
  return prisma.prompt.findUnique({
    where: { id: promptId, userId },
  });
};

// Update an owned prompt and its provided fields and relations
export const updatePromptDb = async ({
  promptId,
  userId,
  title,
  description,
  content,
  tagIds,
  categoryIds,
}: {
  promptId: string;
  userId: string;
  title?: string;
  description?: string;
  content?: string;
  tagIds?: string[];
  categoryIds?: string[];
}) => {
  return prisma.prompt.update({
    where: { id: promptId, userId },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(content !== undefined && { content }),

      // Replace the prompt's tags when tag IDs are provided
      ...(tagIds !== undefined && {
        promptTags: {
          deleteMany: {},
          create: tagIds.map((tagId) => ({ tagId })),
        },
      }),

      // Replace the prompt's categories when category IDs are provided
      ...(categoryIds !== undefined && {
        promptCategories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({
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
};

// Delete a prompt that belongs to the user
export const deletePromptDb = async (promptId: string, userId: string) => {
  return prisma.prompt.delete({
    where: {
      id: promptId,
      userId,
    },
  });
};

// Create a prompt with its tags and categories
export const createPromptDb = async ({
  userId,
  title,
  description,
  content,
  tagIds,
  categoryIds,
}: {
  userId: string;
  title: string;
  description: string;
  content: string;
  tagIds: string[];
  categoryIds: string[];
}) => {
  return prisma.prompt.create({
    data: {
      userId,
      title,
      description,
      content,

      promptTags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },

      promptCategories: {
        create: categoryIds.map((categoryId) => ({ categoryId })),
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
};