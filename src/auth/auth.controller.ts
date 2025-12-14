import { Controller, Post, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, UpdateProfileDto } from './dto/auth.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { ApiErrorResponses, ApiCrudOperation } from '../common/decorators/api-examples.decorator';

@ApiTags('Authentification')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ 
    summary: 'Inscription d\'un nouvel utilisateur',
    description: `
Créer un nouveau compte utilisateur avec email et mot de passe.

**Règles de validation :**
- Email valide et unique
- Mot de passe : minimum 8 caractères
- Prénom et nom requis
- Ville détectée automatiquement (modifiable)

**Réponse :**
- Token JWT valide 24h
- Profil utilisateur (sans mot de passe)
- Email de confirmation envoyé
    `
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Utilisateur créé avec succès',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 201 },
        timestamp: { type: 'string', example: '2024-01-15T10:30:00.000Z' },
        path: { type: 'string', example: '/auth/register' },
        method: { type: 'string', example: 'POST' },
        data: {
          type: 'object',
          properties: {
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'uuid-123' },
                email: { type: 'string', example: 'user@example.com' },
                firstName: { type: 'string', example: 'Jean' },
                lastName: { type: 'string', example: 'Dupont' },
                city: { type: 'string', example: 'Paris' },
                isActive: { type: 'boolean', example: true }
              }
            },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Email déjà utilisé',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        error: { type: 'string', example: 'Conflict' },
        message: { type: 'string', example: 'Cet email est déjà utilisé' }
      }
    }
  })
  @ApiErrorResponses()
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ 
    summary: 'Connexion utilisateur',
    description: `
Authentifier un utilisateur avec email et mot de passe.

**Validation :**
- Email et mot de passe requis
- Compte utilisateur actif (non banni)

**Réponse :**
- Token JWT valide 24h
- Profil utilisateur complet
    `
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Connexion réussie',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        data: {
          type: 'object',
          properties: {
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', example: 'uuid-123' },
                email: { type: 'string', example: 'user@example.com' },
                firstName: { type: 'string', example: 'Jean' },
                lastName: { type: 'string', example: 'Dupont' },
                city: { type: 'string', example: 'Paris' },
                bio: { type: 'string', example: 'Passionné de sport et de rencontres' },
                interests: { type: 'array', items: { type: 'string' }, example: ['sport', 'musique'] }
              }
            },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Identifiants incorrects',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        error: { type: 'string', example: 'Unauthorized' },
        message: { type: 'string', example: 'Email ou mot de passe incorrect' }
      }
    }
  })
  @ApiErrorResponses()
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Récupérer le profil utilisateur' })
  @ApiResponse({ status: 200, description: 'Profil récupéré' })
  async getProfile(@Request() req) {
    return this.authService.getProfile(req.user.id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mettre à jour le profil' })
  @ApiResponse({ status: 200, description: 'Profil mis à jour' })
  async updateProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.authService.updateProfile(req.user.id, updateProfileDto);
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Demander la réinitialisation du mot de passe' })
  @ApiResponse({ status: 200, description: 'Email de réinitialisation envoyé' })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Réinitialiser le mot de passe' })
  @ApiResponse({ status: 200, description: 'Mot de passe réinitialisé' })
  @ApiResponse({ status: 401, description: 'Token invalide ou expiré' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }
}