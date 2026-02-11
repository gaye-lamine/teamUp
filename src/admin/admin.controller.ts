import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminService } from './admin.service';

import { EventsService } from '../events/events.service';
import { CreateEventDto } from '../events/dto/event.dto';

@ApiTags('Administration')
@Controller('admin')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly eventsService: EventsService,
  ) { }

  @Post('events')
  @ApiOperation({ summary: 'Créer un événement officiel (Admin)' })
  @ApiResponse({ status: 201, description: 'Événement officiel créé avec succès' })
  async createOfficialEvent(@Req() req: any, @Body() createEventDto: CreateEventDto) {
    await this.adminService.requireAdmin(req.user.id);
    // Force isOfficial to true
    createEventDto.isOfficial = true;
    return this.eventsService.create(req.user.id, createEventDto);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Récupérer les statistiques globales (Admin)' })
  @ApiResponse({
    status: 200,
    description: 'Statistiques récupérées avec succès',
    schema: {
      type: 'object',
      properties: {
        users: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            active: { type: 'number' },
            banned: { type: 'number' },
            newThisMonth: { type: 'number' }
          }
        },
        events: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            active: { type: 'number' },
            hidden: { type: 'number' },
            thisMonth: { type: 'number' }
          }
        },
        reports: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            pending: { type: 'number' },
            resolved: { type: 'number' }
          }
        },
        comments: {
          type: 'object',
          properties: {
            total: { type: 'number' },
            thisMonth: { type: 'number' }
          }
        },
        citiesActivity: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              city: { type: 'string' },
              eventCount: { type: 'number' },
              userCount: { type: 'number' }
            }
          }
        }
      }
    }
  })
  async getStats(@Req() req: any) {
    await this.adminService.requireAdmin(req.user.id);
    return this.adminService.getStats();
  }

  @Put('events/:id/moderate')
  @ApiOperation({ summary: 'Modérer un événement (masquer/afficher)' })
  @ApiResponse({
    status: 200,
    description: 'Événement modéré avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' }
      }
    }
  })
  async moderateEvent(
    @Param('id') eventId: string,
    @Body() body: { action: 'hide' | 'show'; reason?: string },
    @Req() req: any
  ) {
    await this.adminService.requireAdmin(req.user.id);
    return this.adminService.moderateEvent(eventId, body.action, req.user.id, body.reason);
  }

  @Put('users/:id/ban')
  @ApiOperation({ summary: 'Bannir un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'Utilisateur banni avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' }
      }
    }
  })
  async banUser(
    @Param('id') userId: string,
    @Body() body: { reason?: string },
    @Req() req: any
  ) {
    await this.adminService.requireAdmin(req.user.id);
    return this.adminService.banUser(userId, req.user.id, body.reason);
  }

  @Put('users/:id/unban')
  @ApiOperation({ summary: 'Débannir un utilisateur' })
  @ApiResponse({
    status: 200,
    description: 'Utilisateur débanni avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' }
      }
    }
  })
  async unbanUser(@Param('id') userId: string, @Req() req: any) {
    await this.adminService.requireAdmin(req.user.id);
    return this.adminService.unbanUser(userId, req.user.id);
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: 'Supprimer un commentaire' })
  @ApiResponse({
    status: 200,
    description: 'Commentaire supprimé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' }
      }
    }
  })
  async deleteComment(
    @Param('id') commentId: string,
    @Body() body: { reason?: string },
    @Req() req: any
  ) {
    await this.adminService.requireAdmin(req.user.id);
    return this.adminService.deleteComment(commentId, req.user.id, body.reason);
  }
}