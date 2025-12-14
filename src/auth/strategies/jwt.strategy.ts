import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET') || 'teamup-super-secret-jwt-key-for-development-only';
    console.log('JWT Strategy initialized with secret:', jwtSecret.substring(0, 10) + '...');
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: any) {
    console.log('JWT Payload:', payload);
    try {
      const user = await this.authService.findById(payload.sub);
      console.log('User found:', user ? 'Yes' : 'No');
      if (!user) {
        console.log('User not found for ID:', payload.sub);
        throw new UnauthorizedException('User not found');
      }
      return { id: user.id, email: user.email, role: user.role };
    } catch (error) {
      console.log('JWT validation error:', error.message);
      throw new UnauthorizedException(error.message);
    }
  }
}