import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, And } from 'typeorm';
import { Event } from '../events/entities/event.entity';
import { Participant, ParticipantStatus } from '../events/entities/participant.entity';
import { EmailService } from '../email/email.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(Participant)
    private participantRepository: Repository<Participant>,
    private emailService: EmailService,
    private authService: AuthService,
  ) {}

  // Rappels J-1 : tous les jours à 10h
  @Cron('0 10 * * *')
  async sendDailyReminders() {
    this.logger.log('Envoi des rappels J-1...');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    try {
      // Trouver les événements qui ont lieu demain
      const events = await this.eventRepository.find({
        where: {
          startDate: And(MoreThan(tomorrow), LessThan(dayAfterTomorrow)),
          isActive: true,
        },
      });

      for (const event of events) {
        // Récupérer tous les participants approuvés
        const participants = await this.participantRepository.find({
          where: {
            eventId: event.id,
            status: ParticipantStatus.APPROVED,
          },
        });

        // Envoyer un rappel à chaque participant
        for (const participant of participants) {
          try {
            const user = await this.authService.findById(participant.userId);
            if (user) {
              await this.emailService.sendEventReminder24h(
                user.email,
                user.firstName,
                event.title,
                event.startDate,
                event.address
              );
            }
          } catch (error) {
            this.logger.error(`Erreur envoi rappel J-1 pour ${participant.userId}: ${error.message}`);
          }
        }
      }

      this.logger.log(`Rappels J-1 envoyés pour ${events.length} événements`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi des rappels J-1: ${error.message}`);
    }
  }

  // Rappels H-2 : toutes les heures
  @Cron(CronExpression.EVERY_HOUR)
  async sendHourlyReminders() {
    this.logger.log('Vérification des rappels H-2...');
    
    const now = new Date();
    const in2Hours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const in3Hours = new Date(now.getTime() + 3 * 60 * 60 * 1000);

    try {
      // Trouver les événements qui commencent dans 2-3h
      const events = await this.eventRepository.find({
        where: {
          startDate: And(MoreThan(in2Hours), LessThan(in3Hours)),
          isActive: true,
        },
      });

      for (const event of events) {
        // Récupérer tous les participants approuvés
        const participants = await this.participantRepository.find({
          where: {
            eventId: event.id,
            status: ParticipantStatus.APPROVED,
          },
        });

        // Envoyer un rappel à chaque participant
        for (const participant of participants) {
          try {
            const user = await this.authService.findById(participant.userId);
            if (user) {
              await this.emailService.sendEventReminder2h(
                user.email,
                user.firstName,
                event.title,
                event.startDate,
                event.address
              );
            }
          } catch (error) {
            this.logger.error(`Erreur envoi rappel H-2 pour ${participant.userId}: ${error.message}`);
          }
        }
      }

      if (events.length > 0) {
        this.logger.log(`Rappels H-2 envoyés pour ${events.length} événements`);
      }
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi des rappels H-2: ${error.message}`);
    }
  }

  // Méthode pour envoyer des notifications d'annulation/modification
  async sendEventCancellationNotifications(eventId: string, reason?: string) {
    try {
      const event = await this.eventRepository.findOne({ where: { id: eventId } });
      if (!event) return;

      const participants = await this.participantRepository.find({
        where: {
          eventId,
          status: ParticipantStatus.APPROVED,
        },
      });

      for (const participant of participants) {
        try {
          const user = await this.authService.findById(participant.userId);
          if (user) {
            await this.emailService.sendEventCancelled(
              user.email,
              user.firstName,
              event.title,
              reason
            );
          }
        } catch (error) {
          this.logger.error(`Erreur envoi notification annulation pour ${participant.userId}: ${error.message}`);
        }
      }

      this.logger.log(`Notifications d'annulation envoyées pour l'événement ${event.title}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi des notifications d'annulation: ${error.message}`);
    }
  }

  async sendEventModificationNotifications(eventId: string, changes: string[]) {
    try {
      const event = await this.eventRepository.findOne({ where: { id: eventId } });
      if (!event) return;

      const participants = await this.participantRepository.find({
        where: {
          eventId,
          status: ParticipantStatus.APPROVED,
        },
      });

      for (const participant of participants) {
        try {
          const user = await this.authService.findById(participant.userId);
          if (user) {
            await this.emailService.sendEventModified(
              user.email,
              user.firstName,
              event.title,
              changes
            );
          }
        } catch (error) {
          this.logger.error(`Erreur envoi notification modification pour ${participant.userId}: ${error.message}`);
        }
      }

      this.logger.log(`Notifications de modification envoyées pour l'événement ${event.title}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi des notifications de modification: ${error.message}`);
    }
  }
}