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
  // Insert or update predefined categories.
  for (const name of predefinedCategories) {
    await prisma.category.upsert({
      where: { name },
      update: { isPredefined: true },
      create: { name, isPredefined: true },
    });
  }

  // Insert or update predefined tags.
  for (const name of predefinedTags) {
    await prisma.tag.upsert({
      where: { name },
      update: { isPredefined: true },
      create: { name, isPredefined: true },
    });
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