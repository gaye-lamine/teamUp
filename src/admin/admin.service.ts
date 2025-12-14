import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Event } from '../events/entities/event.entity';
import { User } from '../auth/entities/user.entity';
import { Comment } from '../comments/entities/comment.entity';
import { Report, ReportStatus } from '../reports/entities/report.entity';

export interface AdminStats {
  users: {
    total: number;
    active: number;
    banned: number;
    newThisMonth: number;
  };
  events: {
    total: number;
    active: number;
    hidden: number;
    thisMonth: number;
  };
  reports: {
    total: number;
    pending: number;
    resolved: number;
  };
  comments: {
    total: number;
    thisMonth: number;
  };
  citiesActivity: Array<{
    city: string;
    eventCount: number;
    userCount: number;
  }>;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
  ) {}

  async getStats(): Promise<AdminStats> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Statistiques utilisateurs
    const [totalUsers, activeUsers, bannedUsers, newUsersThisMonth] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { isActive: true } }),
      this.userRepository.count({ where: { isActive: false } }),
      this.userRepository.count({ 
        where: { 
          createdAt: MoreThanOrEqual(startOfMonth) 
        } 
      }),
    ]);

    // Statistiques événements
    const [totalEvents, activeEvents, hiddenEvents, eventsThisMonth] = await Promise.all([
      this.eventRepository.count(),
      this.eventRepository.count({ where: { isActive: true } }),
      this.eventRepository.count({ where: { isActive: false } }),
      this.eventRepository.count({ 
        where: { 
          createdAt: MoreThanOrEqual(startOfMonth) 
        } 
      }),
    ]);

    // Statistiques signalements
    const [totalReports, pendingReports, resolvedReports] = await Promise.all([
      this.reportRepository.count(),
      this.reportRepository.count({ where: { status: ReportStatus.PENDING } }),
      this.reportRepository.count({ where: { status: ReportStatus.RESOLVED } }),
    ]);

    // Statistiques commentaires
    const [totalComments, commentsThisMonth] = await Promise.all([
      this.commentRepository.count(),
      this.commentRepository.count({ 
        where: { 
          createdAt: MoreThanOrEqual(startOfMonth) 
        } 
      }),
    ]);

    // Activité par ville (villes pilotes)
    const citiesActivity = await this.getCitiesActivity();

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        banned: bannedUsers,
        newThisMonth: newUsersThisMonth,
      },
      events: {
        total: totalEvents,
        active: activeEvents,
        hidden: hiddenEvents,
        thisMonth: eventsThisMonth,
      },
      reports: {
        total: totalReports,
        pending: pendingReports,
        resolved: resolvedReports,
      },
      comments: {
        total: totalComments,
        thisMonth: commentsThisMonth,
      },
      citiesActivity,
    };
  }

  async moderateEvent(eventId: string, action: 'hide' | 'show', adminId: string, reason?: string): Promise<{ message: string }> {
    const event = await this.eventRepository.findOne({ where: { id: eventId } });
    
    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    const isActive = action === 'show';
    await this.eventRepository.update({ id: eventId }, { isActive });

    // TODO: Log admin action
    console.log(`Admin ${adminId} ${action === 'hide' ? 'masqué' : 'affiché'} l'événement ${eventId}. Raison: ${reason || 'Non spécifiée'}`);

    return {
      message: `Événement ${action === 'hide' ? 'masqué' : 'affiché'} avec succès.`,
    };
  }

  async banUser(userId: string, adminId: string, reason?: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    if (!user.isActive) {
      return { message: 'Utilisateur déjà banni.' };
    }

    // Bannir l'utilisateur
    await this.userRepository.update({ id: userId }, { isActive: false });

    // Masquer tous ses événements
    await this.eventRepository.update({ organizerId: userId }, { isActive: false });

    // TODO: Log admin action
    console.log(`Admin ${adminId} a banni l'utilisateur ${userId}. Raison: ${reason || 'Non spécifiée'}`);

    return {
      message: 'Utilisateur banni avec succès. Tous ses événements ont été masqués.',
    };
  }

  async unbanUser(userId: string, adminId: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    if (user.isActive) {
      return { message: 'Utilisateur déjà actif.' };
    }

    await this.userRepository.update({ id: userId }, { isActive: true });

    // TODO: Log admin action
    console.log(`Admin ${adminId} a débanni l'utilisateur ${userId}`);

    return {
      message: 'Utilisateur débanni avec succès.',
    };
  }

  async deleteComment(commentId: string, adminId: string, reason?: string): Promise<{ message: string }> {
    const comment = await this.commentRepository.findOne({ where: { id: commentId } });
    
    if (!comment) {
      throw new NotFoundException('Commentaire non trouvé');
    }

    await this.commentRepository.remove(comment);

    // TODO: Log admin action
    console.log(`Admin ${adminId} a supprimé le commentaire ${commentId}. Raison: ${reason || 'Non spécifiée'}`);

    return {
      message: 'Commentaire supprimé avec succès.',
    };
  }

  private async getCitiesActivity(): Promise<Array<{ city: string; eventCount: number; userCount: number }>> {
    const pilotCities = ['Paris', 'Dakar', 'Nice', 'Grasse'];
    
    const citiesActivity = await Promise.all(
      pilotCities.map(async (city) => {
        const [eventCount, userCount] = await Promise.all([
          this.eventRepository.count({ where: { city } }),
          this.userRepository.count({ where: { city } }),
        ]);
        
        return {
          city,
          eventCount,
          userCount,
        };
      })
    );

    return citiesActivity.sort((a, b) => b.eventCount - a.eventCount);
  }

  // Méthodes utilitaires pour vérifier les permissions admin
  async isAdmin(userId: string): Promise<boolean> {
    // Pour le MVP, on peut considérer que certains utilisateurs sont admins
    // En production, il faudrait un système de rôles plus sophistiqué
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    // TODO: Implémenter un système de rôles
    // Pour le MVP, on peut utiliser une liste d'emails admin ou un champ dans la DB
    const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
    return user && adminEmails.includes(user.email);
  }

  async requireAdmin(userId: string): Promise<void> {
    const isAdmin = await this.isAdmin(userId);
    if (!isAdmin) {
      throw new ForbiddenException('Accès réservé aux administrateurs');
    }
  }
}