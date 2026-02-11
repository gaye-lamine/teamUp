import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseIntPipe,
  ParseFloatPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { EventsService } from './events.service';
import { CreateEventDto, UpdateEventDto } from './dto/event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Événements')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créer un événement' })
  @ApiResponse({ status: 201, description: 'Événement créé avec succès' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  async create(@Request() req, @Body() createEventDto: CreateEventDto) {
    return this.eventsService.create(req.user.id, createEventDto);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Trouver des événements à proximité' })
  @ApiQuery({ name: 'latitude', required: true, description: 'Latitude', example: 48.8566 })
  @ApiQuery({ name: 'longitude', required: true, description: 'Longitude', example: 2.3522 })
  @ApiQuery({ name: 'radius', required: false, description: 'Rayon en km', example: 10 })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: 'Nombre d\'éléments par page', example: 20 })
  @ApiResponse({ status: 200, description: 'Événements à proximité' })
  @ApiResponse({ status: 400, description: 'Coordonnées invalides' })
  async findNearby(
    @Query('latitude', ParseFloatPipe) latitude: number,
    @Query('longitude', ParseFloatPipe) longitude: number,
    @Query('radius', new DefaultValuePipe(10), ParseIntPipe) radius: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.eventsService.findNearby(latitude, longitude, radius, page, limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Rechercher des événements' })
  @ApiQuery({ name: 'q', required: true, description: 'Terme de recherche', example: 'vélo' })
  @ApiQuery({ name: 'city', required: false, description: 'Filtrer par ville', example: 'Paris' })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: 'Nombre d\'éléments par page', example: 20 })
  @ApiResponse({ status: 200, description: 'Résultats de recherche' })
  async search(
    @Query('q') query: string,
    @Query('city') city?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit?: number,
  ) {
    return this.eventsService.search(query, city, page, limit);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les événements' })
  @ApiQuery({ name: 'page', required: false, description: 'Numéro de page', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: 'Nombre d\'éléments par page', example: 20 })
  @ApiQuery({ name: 'city', required: false, description: 'Filtrer par ville', example: 'Paris' })
  @ApiQuery({ name: 'tags', required: false, description: 'Filtrer par tags (séparés par des virgules)', example: 'sport,vélo' })
  @ApiResponse({ status: 200, description: 'Liste des événements' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('city') city?: string,
    @Query('tags') tagsString?: string,
  ) {
    const tags = tagsString ? tagsString.split(',').map(tag => tag.trim()) : undefined;
    return this.eventsService.findAll(page, limit, city, tags);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un événement par ID' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Événement trouvé' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Modifier un événement' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Événement modifié avec succès' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 403, description: 'Non autorisé' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async update(
    @Param('id') id: string,
    @Request() req,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    return this.eventsService.update(id, req.user.id, updateEventDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Supprimer un événement' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Événement supprimé avec succès' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 403, description: 'Non autorisé' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async remove(@Param('id') id: string, @Request() req) {
    return this.eventsService.remove(id, req.user.id);
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rejoindre un événement' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Inscription réussie' })
  @ApiResponse({ status: 400, description: 'Impossible de rejoindre l\'événement' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async joinEvent(@Param('id') id: string, @Request() req) {
    return this.eventsService.joinEvent(id, req.user.id);
  }

  @Delete(':id/leave')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Quitter un événement' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Désinscription réussie' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 404, description: 'Participation non trouvée' })
  async leaveEvent(@Param('id') id: string, @Request() req) {
    return this.eventsService.leaveEvent(id, req.user.id);
  }

  @Get(':id/participants')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Récupérer les participants d\'un événement' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiResponse({ status: 200, description: 'Liste des participants' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 404, description: 'Événement non trouvé' })
  async getParticipants(@Param('id') id: string, @Request() req) {
    return this.eventsService.getParticipants(id, req.user.id);
  }

  @Post(':id/participants/:userId/approve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approuver un participant' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiParam({ name: 'userId', description: 'ID de l\'utilisateur à approuver' })
  @ApiResponse({ status: 200, description: 'Participant approuvé' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 403, description: 'Non autorisé' })
  @ApiResponse({ status: 404, description: 'Demande non trouvée' })
  async approveParticipant(
    @Param('id') eventId: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    return this.eventsService.approveParticipant(eventId, userId, req.user.id);
  }

  @Post(':id/participants/:userId/reject')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rejeter un participant' })
  @ApiParam({ name: 'id', description: 'ID de l\'événement' })
  @ApiParam({ name: 'userId', description: 'ID de l\'utilisateur à rejeter' })
  @ApiResponse({ status: 200, description: 'Participant rejeté' })
  @ApiResponse({ status: 401, description: 'Non authentifié' })
  @ApiResponse({ status: 403, description: 'Non autorisé' })
  @ApiResponse({ status: 404, description: 'Demande non trouvée' })
  async rejectParticipant(
    @Param('id') eventId: string,
    @Param('userId') userId: string,
    @Request() req,
  ) {
    return this.eventsService.rejectParticipant(eventId, userId, req.user.id);
  }
}