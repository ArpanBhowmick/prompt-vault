import express from "express";
import cors from "cors";
import { corsOptions } from "./config/corsOptions.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import tagRoutes from "./routes/tag.routes.js";
import categoryRoutes from "./routes/category.routes";
import promptRoutes from "./routes/prompt.routes";



const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoutes);

app.use("/api/tags", tagRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/prompts", promptRoutes);

export default app;
