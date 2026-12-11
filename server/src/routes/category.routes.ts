import { Router } from "express";
import {
  getCategories,
  createCategory,
} from "../controllers/category.controller";
import { verifyJWT } from "../middlewares/verifyJWT";

const categoryRouter = Router();

categoryRouter.get("/", verifyJWT, getCategories);
categoryRouter.post("/", verifyJWT, createCategory);

export default categoryRouter;