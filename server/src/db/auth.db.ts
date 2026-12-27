import { prisma } from "../lib/prisma";

// Find a user by email
export const findUserByEmailDb = async (email: string) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

// Find a user by ID
export const findUserByIdDb = async (id: string) => {
  return prisma.user.findUnique({
    where: { id },
  });
};

// Create a new user
export const createUserDb = async ({
  name,
  email,
  passwordHash,
}: {
  name: string;
  email: string;
  passwordHash: string;
}) => {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });
};
