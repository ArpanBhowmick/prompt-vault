import { prisma } from "../lib/prisma";

// Retrieve predefined categories and the user's custom categories
export const getCategoriesDb = async (userId: string) => {
  return prisma.category.findMany({
    where: {
      OR: [
        { isPredefined: true, userId: null },
        { isPredefined: false, userId },
      ],
    },
    orderBy: { name: "asc" },
  });
};

// Find a predefined category by name
export const findPredefinedCategoryDb = async (categoryName: string) => {
  return prisma.category.findFirst({
    where: {
      name: { equals: categoryName, mode: "insensitive" },
      isPredefined: true,
      userId: null,
    },
  });
};

// Create or reuse a custom category for the user
export const createCategoryDb = async (
  userId: string,
  categoryName: string
) => {
  return prisma.category.upsert({
    where: {
      userId_name: { userId, name: categoryName },
    },
    update: {},
    create: {
      name: categoryName,
      userId,
      isPredefined: false,
    },
  });
};

// Find a user's custom category by ID
export const findCustomCategoryByIdDb = async (
  categoryId: string,
  userId: string
) => {
  return prisma.category.findFirst({
    where: {
      id: categoryId,
      isPredefined: false,
      userId,
    },
  });
};

// Find another of the user's custom categories with the same name
export const findCustomCategoryByNameDb = async (
  userId: string,
  categoryName: string,
  currentCategoryId: string
) => {
  return prisma.category.findFirst({
    where: {
      isPredefined: false,
      userId,
      name: { equals: categoryName, mode: "insensitive" },
      id: { not: currentCategoryId },
    },
  });
};

// Update the name of a user's custom category
export const updateCustomCategoryDb = async (
  categoryId: string,
  userId: string,
  categoryName: string
) => {
  return prisma.category.update({
    where: {
      id: categoryId,
      isPredefined: false,
      userId,
    },
    data: { name: categoryName },
  });
};

// Delete a user's custom category
export const deleteCategoryDb = async (categoryId: string, userId: string) => {
  return prisma.category.delete({
    where: {
      id: categoryId,
      isPredefined: false,
      userId,
    },
  });
};
