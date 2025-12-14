import { Controller, Post, Get, Put, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportsService } from './reports.service';
import { CreateReportDto, ResolveReportDto, ReportResponseDto } from './dto/report.dto';
import { ReportStatus } from './entities/report.entity';

@ApiTags('Signalements')
@Controller()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post('events/:id/report')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Signaler un événement' })
  @ApiResponse({ 
    status: 201, 
    description: 'Signalement créé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Signalement envoyé avec succès. Notre équipe va examiner votre demande.' }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Données invalides ou signalement déjà existant' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async reportEvent(
    @Param('id') eventId: string,
    @Body() createReportDto: CreateReportDto,
    @Req() req: any
  ) {
    return this.reportsService.createReport(eventId, req.user.sub, createReportDto);
  }

  @Get('admin/reports')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister tous les signalements (Admin)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Numéro de page' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Nombre d\'éléments par page' })
  @ApiQuery({ name: 'status', required: false, enum: ReportStatus, description: 'Filtrer par statut' })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des signalements',
    schema: {
      type: 'object',
      properties: {
        reports: { type: 'array', items: { $ref: '#/components/schemas/ReportResponseDto' } },
        total: { type: 'number' },
        page: { type: 'number' },
        totalPages: { type: 'number' }
      }
    }
  })
  async getReports(
    @Req() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ReportStatus
  ) {
    // TODO: Vérifier que l'utilisateur est admin
    // Pour le MVP, on suppose que tous les utilisateurs connectés peuvent voir les signalements
    return this.reportsService.getReports(
      page ? parseInt(page.toString()) : 1,
      limit ? parseInt(limit.toString()) : 20,
      status
    );
  }

  @Get('admin/reports/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Voir un signalement spécifique (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Détails du signalement',
    type: ReportResponseDto
  })
  @ApiResponse({ status: 404, description: 'Signalement non trouvé' })
  async getReport(@Param('id') reportId: string, @Req() req: any) {
    // TODO: Vérifier que l'utilisateur est admin
    return this.reportsService.getReportById(reportId);
  }

  @Put('admin/reports/:id/resolve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Résoudre un signalement (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Signalement résolu avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Signalement résolu (action prise) avec succès.' }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Signalement déjà traité' })
  @ApiResponse({ status: 404, description: 'Signalement non trouvé' })
  async resolveReport(
    @Param('id') reportId: string,
    @Body() resolveReportDto: ResolveReportDto,
    @Req() req: any
  ) {
    // TODO: Vérifier que l'utilisateur est admin
    return this.reportsService.resolveReport(reportId, req.user.sub, resolveReportDto);
  }

  @Get('admin/reports-stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Statistiques des signalements (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistiques des signalements',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        pending: { type: 'number' },
        resolved: { type: 'number' },
        dismissed: { type: 'number' },
        byType: { 
          type: 'object',
          additionalProperties: { type: 'number' }
        }
      }
    }
  })
  async getReportStats(@Req() req: any) {
    // TODO: Vérifier que l'utilisateur est admin
    return this.reportsService.getReportStats();
  }
}