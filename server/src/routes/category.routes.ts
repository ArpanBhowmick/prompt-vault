import { Router } from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller";
import { verifyJWT } from "../middlewares/verifyJWT";

const categoryRouter = Router();

categoryRouter.get("/", verifyJWT, getCategories);
categoryRouter.post("/", verifyJWT, createCategory);
categoryRouter.patch("/:id", verifyJWT, updateCategory);
categoryRouter.delete("/:id", verifyJWT, deleteCategory);

export default categoryRouter;