import { Router } from "express";
import {
  getPrompts,
  createPrompt,
  getPromptById,
  updatePrompt,
  deletePrompt,
  searchPrompts,
  filterPrompts,
  searchFilterPrompts,
} from "../controllers/prompt.controller";
import { verifyJWT } from "../middlewares/verifyJWT";

// Create the prompt router
const promptRouter = Router();

// Retrieve all prompts for the authenticated user
promptRouter.get("/", verifyJWT, getPrompts);

// Search prompts by keyword for the authenticated user
promptRouter.get("/search", verifyJWT, searchPrompts);

// Filter prompts by tag and/or category for the authenticated user
promptRouter.get("/filter", verifyJWT, filterPrompts);

// Search and filter prompts by keyword, tag, and/or category for the authenticated user
promptRouter.get("/search-filter", verifyJWT, searchFilterPrompts);

// Retrieve a single prompt by ID for the authenticated user
promptRouter.get("/:id", verifyJWT, getPromptById);

// Create a new prompt for the authenticated user
promptRouter.post("/", verifyJWT, createPrompt);

// Update an existing prompt by ID for the authenticated user
promptRouter.patch("/:id", verifyJWT, updatePrompt);

// Delete an existing prompt by ID for the authenticated user
promptRouter.delete("/:id", verifyJWT, deletePrompt);

// Export the configured prompt router
export default promptRouter;