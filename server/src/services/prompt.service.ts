import {
  countExistingCategoriesDb,
  countExistingTagsDb,
  createPromptDb,
  updatePromptDb,
} from "../db/prompt.db";

// Validate and create a prompt with its tags and categories
export const createPromptService = async ({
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
  // Remove duplicate IDs
  const uniqueTagIds = [...new Set(tagIds)];
  const uniqueCategoryIds = [...new Set(categoryIds)];

  // Check whether selected tags and categories exist and are accessible
  const [tagCount, categoryCount] = await Promise.all([
    countExistingTagsDb(uniqueTagIds, userId),
    countExistingCategoriesDb(uniqueCategoryIds, userId),
  ]);

  if (
    tagCount !== uniqueTagIds.length ||
    categoryCount !== uniqueCategoryIds.length
  ) {
    return null;
  }

  // Create the prompt with validated relationships
  return createPromptDb({
    userId,
    title: title.trim(),
    description: description.trim(),
    content,
    tagIds: uniqueTagIds,
    categoryIds: uniqueCategoryIds,
  });
};

// Validate and update a prompt with optional fields and relations
export const updatePromptService = async ({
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
  // Remove duplicate IDs
  const uniqueTagIds =
    tagIds !== undefined ? [...new Set<string>(tagIds)] : undefined;

  const uniqueCategoryIds =
    categoryIds !== undefined ? [...new Set<string>(categoryIds)] : undefined;

  // Check whether selected tags and categories exist and are accessible
  const [tagCount, categoryCount] = await Promise.all([
    uniqueTagIds !== undefined ? countExistingTagsDb(uniqueTagIds, userId) : 0,
    uniqueCategoryIds !== undefined
      ? countExistingCategoriesDb(uniqueCategoryIds, userId)
      : 0,
  ]);

  if (
    tagCount !== (uniqueTagIds?.length ?? 0) ||
    categoryCount !== (uniqueCategoryIds?.length ?? 0)
  ) {
    return null;
  }

  // Trim text fields and update the prompt
  return updatePromptDb({
    promptId,
    userId,
    ...(title !== undefined && { title: title.trim() }),
    ...(description !== undefined && { description: description.trim() }),
    ...(content !== undefined && { content }),
    tagIds: uniqueTagIds,
    categoryIds: uniqueCategoryIds,
  });
};
