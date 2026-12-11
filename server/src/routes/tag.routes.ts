import { Router } from "express";
import { getTags, createTag } from "../controllers/tag.controller";
import { verifyJWT } from "../middlewares/verifyJWT";

const tagRouter = Router();

tagRouter.get("/", verifyJWT, getTags);
tagRouter.post("/", verifyJWT, createTag);

export default tagRouter;