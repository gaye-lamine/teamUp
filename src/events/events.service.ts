import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './entities/event.entity';
import { Participant, ParticipantStatus } from './entities/participant.entity';
import { CreateEventDto, UpdateEventDto } from './dto/event.dto';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(Participant)
    private participantRepository: Repository<Participant>,
    private emailService: EmailService,
    private authService: AuthService,
  ) { }

  async create(organizerId: string, createEventDto: CreateEventDto) {
    // Validation des dates
    const startDate = new Date(createEventDto.startDate);
    const endDate = new Date(createEventDto.endDate);
    const now = new Date();

    if (startDate <= now) {
      throw new BadRequestException('La date de début doit être dans le futur');
    }

    if (endDate <= startDate) {
      throw new BadRequestException('La date de fin doit être après la date de début');
    }

    // Validation des âges
    if (createEventDto.minAge && createEventDto.maxAge && createEventDto.minAge > createEventDto.maxAge) {
      throw new BadRequestException('L\'âge minimum ne peut pas être supérieur à l\'âge maximum');
    }

    const event = this.eventRepository.create({
      ...createEventDto,
      startDate,
      endDate,
      organizerId,
      isPublic: createEventDto.isPublic ?? true,
      requiresApproval: createEventDto.requiresApproval ?? false,
      isOfficial: createEventDto.isOfficial ?? false,
    });

    const savedEvent = await this.eventRepository.save(event);

    // Envoyer email de confirmation de création
    try {
      const organizer = await this.authService.findById(organizerId);
      if (organizer) {
        await this.emailService.sendEventCreated(
          organizer.email,
          organizer.firstName,
          savedEvent.title,
          savedEvent.id
        );
      }
    } catch (error) {
      console.error('Erreur envoi email création événement:', error);
    }

    return this.formatEventResponse(savedEvent);
  }

  async findAll(page = 1, limit = 20, city?: string, tags?: string[]) {
    const skip = (page - 1) * limit;

    let query = this.eventRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .where('event.isActive = :isActive', { isActive: true })
      .andWhere('event.isPublic = :isPublic', { isPublic: true })
      .andWhere('event.startDate > :now', { now: new Date() });

    if (city) {
      query = query.andWhere('LOWER(event.city) = LOWER(:city)', { city });
    }

    if (tags && tags.length > 0) {
      query = query.andWhere('event.tags && :tags', { tags });
    }

    const [events, total] = await query
      .orderBy('event.startDate', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      events: events.map(event => this.formatEventResponse(event)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findNearby(latitude: number, longitude: number, radiusKm = 10, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    // Calcul simple de proximité (pour MVP, sans PostGIS)
    // Approximation : 1 degré ≈ 111 km
    const latRange = radiusKm / 111;
    const lonRange = radiusKm / (111 * Math.cos(latitude * Math.PI / 180));

    const query = this.eventRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .where('event.isActive = :isActive', { isActive: true })
      .andWhere('event.isPublic = :isPublic', { isPublic: true })
      .andWhere('event.startDate > :now', { now: new Date() })
      .andWhere('event.latitude IS NOT NULL')
      .andWhere('event.longitude IS NOT NULL')
      .andWhere('event.latitude BETWEEN :latMin AND :latMax', {
        latMin: latitude - latRange,
        latMax: latitude + latRange,
      })
      .andWhere('event.longitude BETWEEN :lonMin AND :lonMax', {
        lonMin: longitude - lonRange,
        lonMax: longitude + lonRange,
      });

    const [events, total] = await query
      .orderBy('event.startDate', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Calculer la distance réelle pour chaque événement
    const eventsWithDistance = events.map(event => {
      const distance = this.calculateDistance(
        latitude, longitude,
        event.latitude, event.longitude
      );
      return {
        ...this.formatEventResponse(event),
        distance: Math.round(distance * 100) / 100, // Arrondir à 2 décimales
      };
    }).filter(event => event.distance <= radiusKm);

    // Trier par distance
    eventsWithDistance.sort((a, b) => a.distance - b.distance);

    return {
      events: eventsWithDistance,
      total: eventsWithDistance.length,
      page,
      totalPages: Math.ceil(eventsWithDistance.length / limit),
      center: { latitude, longitude },
      radiusKm,
    };
  }

  async search(query: string, city?: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    let queryBuilder = this.eventRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .where('event.isActive = :isActive', { isActive: true })
      .andWhere('event.isPublic = :isPublic', { isPublic: true })
      .andWhere('event.startDate > :now', { now: new Date() });

    // Recherche textuelle dans titre, description et tags
    if (query) {
      queryBuilder = queryBuilder.andWhere(
        '(LOWER(event.title) LIKE LOWER(:query) OR LOWER(event.description) LIKE LOWER(:query))',
        { query: `%${query}%` }
      );
    }

    if (city) {
      queryBuilder = queryBuilder.andWhere('LOWER(event.city) = LOWER(:city)', { city });
    }

    const [events, total] = await queryBuilder
      .orderBy('event.startDate', 'ASC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      events: events.map(event => this.formatEventResponse(event)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      query,
      city,
    };
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Formule de Haversine pour calculer la distance entre deux points
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  async findOne(id: string) {
    const event = await this.eventRepository.findOne({
      where: { id, isActive: true },
      relations: ['organizer'],
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    // Incrémenter le compteur de vues
    await this.eventRepository.increment({ id }, 'viewCount', 1);

    return this.formatEventResponse(event);
  }

  async update(id: string, userId: string, updateEventDto: UpdateEventDto) {
    const event = await this.eventRepository.findOne({
      where: { id, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenException('Vous ne pouvez modifier que vos propres événements');
    }

    // Vérifier que l'événement n'a pas encore commencé
    if (event.startDate <= new Date()) {
      throw new ForbiddenException('Impossible de modifier un événement qui a déjà commencé');
    }

    // Validation des nouvelles dates si fournies
    if (updateEventDto.startDate || updateEventDto.endDate) {
      const startDate = updateEventDto.startDate ? new Date(updateEventDto.startDate) : event.startDate;
      const endDate = updateEventDto.endDate ? new Date(updateEventDto.endDate) : event.endDate;

      if (startDate <= new Date()) {
        throw new BadRequestException('La date de début doit être dans le futur');
      }

      if (endDate <= startDate) {
        throw new BadRequestException('La date de fin doit être après la date de début');
      }

      updateEventDto.startDate = startDate.toISOString();
      updateEventDto.endDate = endDate.toISOString();
    }

    Object.assign(event, updateEventDto);
    const updatedEvent = await this.eventRepository.save(event);

    return this.formatEventResponse(updatedEvent);
  }

  async remove(id: string, userId: string) {
    const event = await this.eventRepository.findOne({
      where: { id, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== userId) {
      throw new ForbiddenException('Vous ne pouvez supprimer que vos propres événements');
    }

    // Soft delete
    event.isActive = false;
    await this.eventRepository.save(event);

    return { message: 'Événement supprimé avec succès' };
  }

  async joinEvent(eventId: string, userId: string) {
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId === userId) {
      throw new BadRequestException('Vous ne pouvez pas rejoindre votre propre événement');
    }

    // Vérifier si déjà inscrit
    const existingParticipant = await this.participantRepository.findOne({
      where: { eventId, userId },
    });

    if (existingParticipant) {
      throw new BadRequestException('Vous êtes déjà inscrit à cet événement');
    }

    // Vérifier la capacité
    if (event.participantCount >= event.maxCapacity) {
      throw new BadRequestException('Événement complet');
    }

    // Créer la participation
    const participant = this.participantRepository.create({
      eventId,
      userId,
      status: event.requiresApproval ? ParticipantStatus.PENDING : ParticipantStatus.APPROVED,
    });

    await this.participantRepository.save(participant);

    // Mettre à jour le compteur si approuvé automatiquement
    if (!event.requiresApproval) {
      await this.eventRepository.increment({ id: eventId }, 'participantCount', 1);
    }

    // Envoyer email de confirmation d'inscription (seulement si approuvé)
    if (!event.requiresApproval) {
      try {
        const user = await this.authService.findById(userId);
        if (user) {
          await this.emailService.sendEventJoined(
            user.email,
            user.firstName,
            event.title,
            event.startDate,
            event.address
          );
        }
      } catch (error) {
        console.error('Erreur envoi email inscription:', error);
      }
    }

    return {
      message: event.requiresApproval
        ? 'Demande d\'inscription envoyée, en attente d\'approbation'
        : 'Inscription confirmée',
      status: participant.status,
    };
  }

  async leaveEvent(eventId: string, userId: string) {
    const participant = await this.participantRepository.findOne({
      where: { eventId, userId },
    });

    if (!participant) {
      throw new NotFoundException('Vous n\'êtes pas inscrit à cet événement');
    }

    // Récupérer les infos de l'événement pour l'email
    const event = await this.eventRepository.findOne({ where: { id: eventId } });

    await this.participantRepository.remove(participant);

    // Décrémenter le compteur si était approuvé
    if (participant.status === ParticipantStatus.APPROVED) {
      await this.eventRepository.decrement({ id: eventId }, 'participantCount', 1);
    }

    // Envoyer email de confirmation de désinscription
    if (event) {
      try {
        const user = await this.authService.findById(userId);
        if (user) {
          await this.emailService.sendEventLeft(
            user.email,
            user.firstName,
            event.title
          );
        }
      } catch (error) {
        console.error('Erreur envoi email désinscription:', error);
      }
    }

    return { message: 'Désinscription réussie' };
  }

  async getParticipants(eventId: string, userId: string) {
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    // Seul l'organisateur peut voir tous les participants
    const isOrganizer = event.organizerId === userId;

    const participants = await this.participantRepository.find({
      where: {
        eventId,
        status: isOrganizer ? undefined : ParticipantStatus.APPROVED,
      },
      relations: ['user'],
    });

    return participants.map(p => ({
      id: p.id,
      status: p.status,
      joinedAt: p.joinedAt,
      user: {
        id: p.user.id,
        firstName: p.user.firstName,
        lastName: p.user.lastName,
        pseudo: p.user.pseudo,
        profilePicture: p.user.profilePicture,
      },
    }));
  }

  async approveParticipant(eventId: string, userId: string, organizerId: string) {
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== organizerId) {
      throw new ForbiddenException('Seul l\'organisateur peut approuver les participants');
    }

    const participant = await this.participantRepository.findOne({
      where: { eventId, userId, status: ParticipantStatus.PENDING },
    });

    if (!participant) {
      throw new NotFoundException('Demande de participation non trouvée');
    }

    // Vérifier la capacité
    if (event.participantCount >= event.maxCapacity) {
      throw new BadRequestException('Événement complet');
    }

    participant.status = ParticipantStatus.APPROVED;
    await this.participantRepository.save(participant);

    // Incrémenter le compteur
    await this.eventRepository.increment({ id: eventId }, 'participantCount', 1);

    return { message: 'Participant approuvé avec succès' };
  }

  async rejectParticipant(eventId: string, userId: string, organizerId: string) {
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    if (event.organizerId !== organizerId) {
      throw new ForbiddenException('Seul l\'organisateur peut rejeter les participants');
    }

    const participant = await this.participantRepository.findOne({
      where: { eventId, userId, status: ParticipantStatus.PENDING },
    });

    if (!participant) {
      throw new NotFoundException('Demande de participation non trouvée');
    }

    participant.status = ParticipantStatus.REJECTED;
    await this.participantRepository.save(participant);

    return { message: 'Participant rejeté' };
  }

  private formatEventResponse(event: Event) {
    return {
      id: event.id,
      title: event.title,
      description: event.description,
      tags: event.tags || [],
      startDate: event.startDate.toISOString(),
      endDate: event.endDate.toISOString(),
      address: event.address,
      city: event.city,
      latitude: event.latitude,
      longitude: event.longitude,
      maxCapacity: event.maxCapacity,
      participantCount: event.participantCount,
      minAge: event.minAge,
      maxAge: event.maxAge,
      dressCode: event.dressCode,
      materialTobring: event.materialTobring,
      isPublic: event.isPublic,
      requiresApproval: event.requiresApproval,
      viewCount: event.viewCount,
      organizer: event.organizer ? {
        id: event.organizer.id,
        firstName: event.organizer.firstName,
        lastName: event.organizer.lastName,
        pseudo: event.organizer.pseudo,
        profilePicture: event.organizer.profilePicture,
      } : undefined,
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    };
  }
}