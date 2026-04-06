import { AuthTokens, JWTPayload, ServiceError } from "@shared/types";
import prisma from "./database";
import { createServiceError } from "@shared/utils";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { StringValue } from "ms";

export class AuthService {
  private readonly jwtSecret: string;
  private readonly jwtRefreshSecret: string;
  private readonly jwtExpiresIn: string;
  private readonly jwtRefreshExpiresIn: string;
  private readonly bcryptRounds: number;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET!; // Non-null assertion operator since we will throw an error if it's not defined
    this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET!;
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || "15m";
    this.jwtRefreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || "7d";
    this.bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS || "10", 10);

    if (!this.jwtSecret || !this.jwtRefreshSecret) {
      throw new Error("Jwt secrets are not defined in environment varaibles");
    }
  }
  async register(email: string, password: string): Promise<AuthTokens> {
    //check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      throw createServiceError(
        "User with this email already exists",
        400,
        "USER_EXISTS",
      );
    }

    //hash the password
    const hashedPassword = await bcrypt.hash(password, this.bcryptRounds);

    //create the user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    //generate tokens
    return this.generateTokens(user.id, user.email);
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    //find user
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw createServiceError(
        "Invalid email or password",
        401,
        "INVALID_CREDENTIALS",
      );
    }
    // compare and verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw createServiceError(
        "Invalid email or password",
        401,
        "INVALID_CREDENTIALS",
      );
    }

    //generate tokens
    return this.generateTokens(user.id, user.email);
  }

	//refresh access token using refresh token, refresh token will be rotated and old one will be deleted
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      //verify refresh token
      const decoded: any = jwt.verify(
        refreshToken,
        this.jwtRefreshSecret,
      ) as JWTPayload;

      // check if refresh token exists in database
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });
      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw createServiceError("Invalid or expired refresh token", 401);
      }

      //generate new tokens, refresh token will be rotated and old one will be deleted
      const tokens = await this.generateTokens(
        storedToken.user.id,
        storedToken.user.email,
      );
      //delete old refresh token
      await prisma.refreshToken.delete({
        where: { token: storedToken.id },
      });
      return tokens;
    } catch (error) {
      if (error instanceof ServiceError) {
        throw error;
      }
      throw createServiceError("Invalid refresh token", 500, error);
    }
  }

  async logout(refreshToken: string): Promise<void> {
    // delete refresh token from database
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

	
	//validate access token and return decoded payload, this will be used in auth middleware to protect routes
  async validateToken(token: string): Promise<JWTPayload> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as JWTPayload;

      //check if user exists
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw createServiceError("User not found", 404, "USER_NOT_FOUND");
      }
      return decoded;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw createServiceError("Invalid token", 401, "INVALID_TOKEN");
      }
      throw createServiceError("Token validation failed", 500, error);
    }
  }

  private async generateTokens(
    userId: string,
    email: string,
  ): Promise<AuthTokens> {
    const payload = { userId, email };

    //generate access token
    const accessTokenOptions: SignOptions = {
      expiresIn: this.jwtExpiresIn as StringValue,
    };

    const accessToken = jwt.sign(
      payload,
      this.jwtSecret,
      accessTokenOptions,
    ) as string;

    //generate refresh token
    const refreshTokenOptions: SignOptions = {
      expiresIn: this.jwtRefreshExpiresIn as StringValue,
    };

    const refreshToken = jwt.sign(
      payload,
      this.jwtRefreshSecret,
      refreshTokenOptions,
    ) as string;

    //store refresh token in database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

    await prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw createServiceError("User not found", 404, "USER_NOT_FOUND");
    }
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    //delete user and associated refresh tokens
    await prisma.$transaction([
      prisma.refreshToken.deleteMany({ where: { userId } }),
      prisma.user.delete({ where: { id: userId } }),
    ]);
  }
}
