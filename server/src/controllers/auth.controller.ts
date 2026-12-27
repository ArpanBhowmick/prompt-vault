import type { Request, Response } from "express";
import { findUserByEmailDb, findUserByIdDb } from "../db/auth.db";
import { loginService, registerService } from "../services/auth.service";
import {
  generateAccessToken,
  verifyRefreshToken,
} from "../helpers/token.js";
import { Prisma } from "../../generated/prisma/client.js";

export const register = async (req: Request, res: Response) => {
  try {
    // Validate inputs
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and at most 72 bytes",
      });
    }

    // Check existing user
    const existingUser = await findUserByEmailDb(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Register user through the service layer
    const { accessToken, refreshToken, user } = await registerService({
      name,
      email: normalizedEmail,
      password,
    });

    // Set refresh token cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return user details
    return res.status(201).json({
      message: "Registration successful",
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    // Handle errors
    console.error("Registration error:", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      String(error.meta?.target).toLowerCase().includes("email")
    ) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    // Validate inputs
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Validate maximum password length
    if (Buffer.byteLength(password) > 72) {
      return res.status(400).json({
        message: "Password must not exceed 72 bytes",
      });
    }

    // Authenticate user through the service layer
    const normalizedEmail = email.trim().toLowerCase();

    const result = await loginService({
      email: normalizedEmail,
      password,
    });

    if (!result) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const { accessToken, refreshToken, user } = result;

    // Set refresh token cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return user details
    return res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    // Handle errors
    console.error(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const refreshAccessToken = async (req: Request, res: Response) => {
  try {
    // Read refresh token
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token is required",
      });
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    if (typeof decoded === "string" || !decoded.userId) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    // Find user
    const user = await findUserByIdDb(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: "User not found",
      });
    }

    // Generate access token
    const accessToken = generateAccessToken(user.id);

    // Return new access token
    return res.status(200).json({
      message: "Access token refreshed successfully",
      accessToken,
    });
  } catch (error) {
    // Handle token errors
    if (error instanceof Error && error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Your session has expired. Please log in again.",
      });
    }

    if (error instanceof Error && error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Please log in again to continue.",
      });
    }

    // Handle unexpected errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
};

export const logout = (req: Request, res: Response) => {
  try {
    // Clear refresh token cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    // Return success response
    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    // Handle errors
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
};
