import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
  CanActivate,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { isJWT } from 'class-validator';
import { TokenService } from '../token.service';
import { AuthService } from '../auth.service';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly tokenService: TokenService,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const token = this.extractTokenOptional(request);

    if (token) {
      try {
        const payload = this.tokenService.verifyToken(token);
        const user = await this.authService.validateUser(payload.sub);

        if (user) {
          request.user = user;
        }
      } catch (error) {
        // Token invalid, continue without user
      }
    }

    if (!request.user) {
      throw new UnauthorizedException('Login required');
    }

    return true;
  }

  protected extractToken(request: Request): string {
    const { authorization } = request.headers as { authorization?: string };
    if (!authorization || authorization?.trim() === '') {
      throw new UnauthorizedException('Login required');
    }

    const [bearer, token] = authorization.split(' ');
    if (bearer?.toLowerCase() !== 'bearer' || !token || !isJWT(token)) {
      throw new UnauthorizedException('Login required');
    }
    return token;
  }

  protected extractTokenOptional(request: Request): string | null {
    const { authorization } = request.headers as { authorization?: string };
    if (!authorization || authorization?.trim() === '') {
      return null;
    }

    const [bearer, token] = authorization.split(' ');
    if (bearer?.toLowerCase() !== 'bearer' || !token || !isJWT(token)) {
      return null;
    }
    return token;
  }
}

