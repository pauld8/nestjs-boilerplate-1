import { config } from '@app/config';

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export interface JwtTokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayloadBase {
  sub: string; // user ID
  phoneNumber: string;
  role: string;
}

export interface DecodedToken<T = JwtPayloadBase> {
  payload: T;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtHelper {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Generate an access token
   */
  generateAccessToken(payload: JwtPayloadBase): string {
    return this.jwtService.sign(payload, {
      secret: config().jwtSecret,
      expiresIn: config().jwtExpirationTime,
    });
  }

  /**
   * Generate a refresh token
   */
  generateRefreshToken(payload: JwtPayloadBase): string {
    return this.jwtService.sign(payload, {
      secret: config().jwtRefreshTokenSecret,
      expiresIn: config().jwtRefreshTokenExpirationTime,
    });
  }

  /**
   * Generate both access and refresh tokens
   */
  generateTokenPair(payload: JwtPayloadBase): JwtTokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  /**
   * Verify a token and return the decoded payload
   * @throws UnauthorizedException if token is invalid or expired
   */
  verifyToken<T extends object = JwtPayloadBase>(token: string): T {
    try {
      return this.jwtService.verify<T>(token, {
        secret: config().jwtSecret,
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  /**
   * Decode a token without verification (use with caution)
   * Returns null if token is malformed
   */
  decodeToken<T = JwtPayloadBase>(token: string): T | null {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const decoded = this.jwtService.decode(token);
      return decoded as T;
    } catch {
      return null;
    }
  }

  /**
   * Extract and decode token payload with metadata (iat, exp)
   */
  getTokenDetails<T = JwtPayloadBase>(token: string): DecodedToken<T> | null {
    const decoded = this.decodeToken<T & { iat?: number; exp?: number }>(token);
    if (!decoded) return null;

    const { iat, exp, ...payload } = decoded as T & {
      iat: number;
      exp: number;
    };
    return {
      payload: payload as T,
      iat,
      exp,
    };
  }

  /**
   * Check if a token is expired without throwing an error
   */
  isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken<{ exp?: number }>(token);
      if (!decoded || !decoded.exp) return true;

      const currentTime = Math.floor(Date.now() / 1000);
      return decoded.exp < currentTime;
    } catch {
      return true;
    }
  }

  /**
   * Get token expiration time as a Date object
   */
  getTokenExpiration(token: string): Date | null {
    const decoded = this.decodeToken<{ exp?: number }>(token);
    if (!decoded || !decoded.exp) return null;

    return new Date(decoded.exp * 1000);
  }

  /**
   * Get time remaining until token expires (in seconds)
   * Returns 0 if expired or invalid
   */
  getTimeUntilExpiration(token: string): number {
    try {
      const decoded = this.decodeToken<{ exp?: number }>(token);
      if (!decoded || !decoded.exp) return 0;

      const currentTime = Math.floor(Date.now() / 1000);
      const remaining = decoded.exp - currentTime;
      return remaining > 0 ? remaining : 0;
    } catch {
      return 0;
    }
  }

  /**
   * Extract token from Authorization header
   * Handles both "Bearer token" and "token" formats
   */
  extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader) return null;

    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
      return parts[1];
    }

    // If no "Bearer" prefix, assume the whole string is the token
    return authHeader;
  }

  /**
   * Verify and extract payload from Authorization header
   */
  verifyFromHeader<T extends object = JwtPayloadBase>(
    authHeader: string | undefined,
  ): T | null {
    const token = this.extractTokenFromHeader(authHeader);
    if (!token) return null;

    try {
      return this.verifyToken<T>(token);
    } catch {
      return null;
    }
  }

  /**
   * Check if token needs refresh (e.g., less than 15 minutes remaining)
   * @param thresholdSeconds - Refresh threshold in seconds (default: 900 = 15 minutes)
   */
  shouldRefreshToken(token: string, thresholdSeconds: number = 900): boolean {
    const remaining = this.getTimeUntilExpiration(token);
    return remaining > 0 && remaining < thresholdSeconds;
  }

  /**
   * Refresh token if valid and return new token pair
   * @throws UnauthorizedException if refresh token is invalid
   */
  async refreshTokenPair(refreshToken: string): Promise<JwtTokenPair> {
    const payload = this.verifyToken<JwtPayloadBase>(refreshToken);

    // Remove JWT metadata fields before generating new tokens
    const { sub, phoneNumber, role } = payload;
    const cleanPayload: JwtPayloadBase = { sub, phoneNumber, role };

    return this.generateTokenPair(cleanPayload);
  }

  /**
   * Get user ID from token without full verification
   * Useful for logging or non-critical operations
   */
  getUserIdFromToken(token: string): string | null {
    const decoded = this.decodeToken<JwtPayloadBase>(token);
    return decoded?.sub || null;
  }
}
