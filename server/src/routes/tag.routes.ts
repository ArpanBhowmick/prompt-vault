import { Router } from "express";
import {
  getTags,
  createTag,
  updateTag,
  deleteTag,
} from "../controllers/tag.controller";
import { verifyJWT } from "../middlewares/verifyJWT";

const tagRouter = Router();

tagRouter.get("/", verifyJWT, getTags);
tagRouter.post("/", verifyJWT, createTag);
tagRouter.patch("/:id", verifyJWT, updateTag);
tagRouter.delete("/:id", verifyJWT, deleteTag);

export default tagRouter;