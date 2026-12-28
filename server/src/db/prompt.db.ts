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

// Search a user's prompts by keyword in title, description, or content
export const searchPromptsDb = async (userId: string, searchTerm: string) => {
  return prisma.prompt.findMany({
    where: {
      userId,
      OR: [
        { title: { contains: searchTerm, mode: "insensitive" } },
        { description: { contains: searchTerm, mode: "insensitive" } },
        { content: { contains: searchTerm, mode: "insensitive" } },
      ],
    },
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

// Filter a user's prompts by tag and/or category through their junction relations
export const filterPromptsDb = async (
  userId: string,
  tagId?: string,
  categoryId?: string
) => {
  return prisma.prompt.findMany({
    where: {
      userId,
      // Apply each relation filter only when the corresponding ID is provided
      ...(tagId && { promptTags: { some: { tagId } } }),
      ...(categoryId && { promptCategories: { some: { categoryId } } }),
    },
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

// Search and filter a user's prompts by keyword, tag, and/or category
export const searchFilterPromptsDb = async (
  userId: string,
  search?: string,
  tagId?: string,
  categoryId?: string
) => {
  return prisma.prompt.findMany({
    where: {
      userId,

      // Apply case-insensitive keyword matching only when a search term is provided
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { content: { contains: search, mode: "insensitive" } },
        ],
      }),

      // Apply each relation filter only when the corresponding ID is provided
      ...(tagId && {
        promptTags: { some: { tagId } },
      }),

      ...(categoryId && {
        promptCategories: { some: { categoryId } },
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
    orderBy: { createdAt: "desc" },
  });
};


// Count selected tags that are predefined or owned by the user
export const countExistingTagsDb = async (
  tagIds: string[],
  userId: string
) => {
  return prisma.tag.count({
    where: {
      id: { in: tagIds },
      OR: [
        { isPredefined: true, userId: null },
        { isPredefined: false, userId },
      ],
    },
  });
};

// Count selected categories that are predefined or owned by the user
export const countExistingCategoriesDb = async (
  categoryIds: string[],
  userId: string
) => {
  return prisma.category.count({
    where: {
      id: { in: categoryIds },
      OR: [
        { isPredefined: true, userId: null },
        { isPredefined: false, userId },
      ],
    },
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