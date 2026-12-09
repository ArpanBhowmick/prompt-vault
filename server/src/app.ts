import express from "express";
import cors from "cors";
import { corsOptions } from "./config/corsOptions.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";



const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoutes);

export default app;
