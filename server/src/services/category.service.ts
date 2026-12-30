import type { Category } from "../../generated/prisma/client";
import {
  createCategoryDb,
  findCustomCategoryByIdDb,
  findCustomCategoryByNameDb,
  findPredefinedCategoryDb,
  updateCustomCategoryDb,
} from "../db/category.db";

// Create a custom category or reuse an existing category
export const createCategoryService = async ({
  userId,
  categoryName,
}: {
  userId: string;
  categoryName: string;
}) => {
  const predefinedCategory = await findPredefinedCategoryDb(categoryName);

  if (predefinedCategory) {
    return predefinedCategory;
  }

  return createCategoryDb(userId, categoryName);
};

type UpdateCategoryResult =
  | { status: "updated"; category: Category }
  | { status: "not_found" }
  | { status: "conflict" };

// Update a user's custom category if the new name is available
export const updateCategoryService = async ({
  categoryId,
  userId,
  categoryName,
}: {
  categoryId: string;
  userId: string;
  categoryName: string;
}): Promise<UpdateCategoryResult> => {
  const existingCategory = await findCustomCategoryByIdDb(categoryId, userId);

  if (!existingCategory) {
    return { status: "not_found" };
  }

  const [predefinedCategory, duplicateCategory] = await Promise.all([
    findPredefinedCategoryDb(categoryName),
    findCustomCategoryByNameDb(userId, categoryName, categoryId),
  ]);

  if (predefinedCategory || duplicateCategory) {
    return { status: "conflict" };
  }

  const category = await updateCustomCategoryDb(
    categoryId,
    userId,
    categoryName
  );

  return { status: "updated", category };
};
