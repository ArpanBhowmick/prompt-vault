import { prisma } from "../lib/prisma";

// Retrieve predefined tags and the user's custom tags
export const getTagsDb = async (userId: string) => {
  return prisma.tag.findMany({
    where: {
      OR: [
        { isPredefined: true, userId: null },
        { isPredefined: false, userId },
      ],
    },
    orderBy: { name: "asc" },
  });
};

// Find a predefined tag by name
export const findPredefinedTagDb = async (tagName: string) => {
  return prisma.tag.findFirst({
    where: {
      name: { equals: tagName, mode: "insensitive" },
      isPredefined: true,
      userId: null,
    },
  });
};

// Create or reuse a custom tag for the user
export const createTagDb = async (userId: string, tagName: string) => {
  return prisma.tag.upsert({
    where: {
      userId_name: { userId, name: tagName  },
    },
    update: {},
    create: {
      name: tagName,
      userId,
      isPredefined: false,
    },
  });
};

// Find a user's custom tag by ID
export const findCustomTagByIdDb = async (tagId: string, userId: string) => {
  return prisma.tag.findFirst({
    where: {
      id: tagId,
      isPredefined: false,
      userId,
    },
  });
};

// Find another of the user's custom tags with the same name
export const findCustomTagByNameDb = async (
  userId: string,
  tagName: string,
  currentTagId: string
) => {
  return prisma.tag.findFirst({
    where: {
      isPredefined: false,
      userId,
      name: { equals: tagName, mode: "insensitive" },
      id: { not: currentTagId },
    },
  });
};

// Update the name of a user's custom tag
export const updateCustomTagDb = async (
  tagId: string,
  userId: string,
  tagName: string
) => {
  return prisma.tag.update({
    where: {
      id: tagId,
      isPredefined: false,
      userId,
    },
    data: { name: tagName },
  });
};

// Delete a user's custom tag
export const deleteTagDb = async (tagId: string, userId: string) => {
  return prisma.tag.delete({
    where: {
      id: tagId,
      isPredefined: false,
      userId,
    },
  });
};






