import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const verifyJWT = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Please log in to continue",
      });
    }

    const accessToken = authHeader.split(" ")[1];

    if (!accessToken) {
      return res.status(401).json({
        message: "Please log in to continue",
      });
    }

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET!
    );

    if (typeof decoded === "string" || typeof decoded.userId !== "string") {
      return res.status(401).json({
        message: "Please log in again",
      });
    }

    req.user = { userId: decoded.userId };

    next();
  } catch (error) {
    console.error(error);

    return res.status(401).json({
      message: "Please log in again to continue",
    });
  }
};