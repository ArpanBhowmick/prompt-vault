import type { Tag } from "../../generated/prisma/client";
import {
  createTagDb,
  findCustomTagByIdDb,
  findCustomTagByNameDb,
  findPredefinedTagDb,
  updateCustomTagDb,
} from "../db/tag.db";

// Create a custom tag or reuse an existing tag
export const createTagService = async ({
  userId,
  tagName,
}: {
  userId: string;
  tagName: string;
}) => {
 const predefinedTag = await findPredefinedTagDb(tagName);

  if (predefinedTag) {
    return predefinedTag;
  }

  return createTagDb(userId, tagName);
};

type UpdateTagResult =
  | { status: "updated"; tag: Tag }
  | { status: "not_found" }
  | { status: "conflict" };

// Update a user's custom tag if the new name is available
export const updateTagService = async ({
  tagId,
  userId,
  tagName,
}: {
  tagId: string;
  userId: string;
  tagName: string;
}): Promise<UpdateTagResult> => {
  const existingTag = await findCustomTagByIdDb(tagId, userId);

  if (!existingTag) {
    return { status: "not_found" };
  }

  const [predefinedTag, duplicateTag] = await Promise.all([
    findPredefinedTagDb(tagName),
    findCustomTagByNameDb(userId, tagName, tagId),
  ]);

  if (predefinedTag || duplicateTag) {
    return { status: "conflict" };
  }

  const tag = await updateCustomTagDb(tagId, userId, tagName);

  return { status: "updated", tag };
};