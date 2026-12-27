import bcrypt from "bcryptjs";
import {
  createUserDb,
  findUserByEmailDb,
} from "../db/auth.db";
import { generateAccessToken, generateRefreshToken } from "../helpers/token.js";

const buildAuthResult = (user: {
  id: string;
  name: string;
  email: string;
}) => {
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
};

// Hash the password, create the user, and generate auth tokens
export const registerService = async ({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}) => {
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await createUserDb({
    name: name.trim(),
    email,
    passwordHash,
  });

  return buildAuthResult(user);
};

// Verify credentials and generate auth tokens
export const loginService = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  const user = await findUserByEmailDb(email);

  if (!user || !user.passwordHash) {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return null;
  }

  return buildAuthResult(user);
};
