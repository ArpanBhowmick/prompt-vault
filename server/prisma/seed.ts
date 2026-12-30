import "dotenv/config";
import { prisma } from "../src/lib/prisma";

// Predefined categories available to all users
const predefinedCategories = [
  "Programming",
  "Education",
  "Research",
  "Productivity",
  "Content Writing",
  "Business",
  "Marketing",
  "Creative Writing",
];

// Predefined tags available to all users
const predefinedTags = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "SQL",
  "Debugging",
  "Learning",
];

const seed = async () => {
  // Insert predefined categories if they don't exist.
  for (const name of predefinedCategories) {
    const existingCategory = await prisma.category.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        isPredefined: true,
        userId: null,
      },
    });

    if (!existingCategory) {
      await prisma.category.create({
        data: { name, isPredefined: true, userId: null },
      });
    }
  }

  // Insert predefined tags if they don't exist.
  for (const name of predefinedTags) {
    const existingTag = await prisma.tag.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        isPredefined: true,
        userId: null,
      },
    });

    if (!existingTag) {
      await prisma.tag.create({
        data: { name, isPredefined: true, userId: null },
      });
    }
  }

  console.log("Database seeding completed successfully.");
};

// Execute the seed function, handle errors,
// and close the database connection after execution.
seed()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });