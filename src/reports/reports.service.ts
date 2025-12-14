import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report, ReportStatus } from './entities/report.entity';
import { Event } from '../events/entities/event.entity';
import { User } from '../auth/entities/user.entity';
import { CreateReportDto, ResolveReportDto, ReportResponseDto } from './dto/report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async createReport(eventId: string, reporterId: string, createReportDto: CreateReportDto): Promise<{ message: string }> {
    // Vérifier que l'événement existe
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    // Empêcher l'organisateur de signaler son propre événement
    if (event.organizerId === reporterId) {
      throw new BadRequestException('Vous ne pouvez pas signaler votre propre événement');
    }

    // Vérifier si l'utilisateur a déjà signalé cet événement
    const existingReport = await this.reportRepository.findOne({
      where: {
        eventId,
        reporterId,
        status: ReportStatus.PENDING,
      },
    });

    if (existingReport) {
      throw new BadRequestException('Vous avez déjà signalé cet événement');
    }

    // Créer le signalement
    const report = this.reportRepository.create({
      ...createReportDto,
      eventId,
      reporterId,
    });

    await this.reportRepository.save(report);

    return {
      message: 'Signalement envoyé avec succès. Notre équipe va examiner votre demande.',
    };
  }

  async getReports(
    page = 1,
    limit = 20,
    status?: ReportStatus
  ): Promise<{
    reports: ReportResponseDto[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const queryBuilder = this.reportRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.reporter', 'reporter')
      .leftJoinAndSelect('report.event', 'event')
      .leftJoinAndSelect('report.admin', 'admin')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .orderBy('report.createdAt', 'DESC');

    if (status) {
      queryBuilder.where('report.status = :status', { status });
    }

    const [reports, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const formattedReports: ReportResponseDto[] = reports.map(report => ({
      id: report.id,
      type: report.type,
      description: report.description,
      status: report.status,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      reporter: {
        id: report.reporter.id,
        firstName: report.reporter.firstName,
        lastName: report.reporter.lastName,
        email: report.reporter.email,
      },
      event: {
        id: report.event.id,
        title: report.event.title,
        organizerId: report.event.organizerId,
        organizerName: `${report.event.organizer?.firstName} ${report.event.organizer?.lastName}`,
      },
      adminNotes: report.adminNotes,
      admin: report.admin ? {
        id: report.admin.id,
        firstName: report.admin.firstName,
        lastName: report.admin.lastName,
      } : undefined,
    }));

    return {
      reports: formattedReports,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getReportById(reportId: string): Promise<ReportResponseDto> {
    const report = await this.reportRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.reporter', 'reporter')
      .leftJoinAndSelect('report.event', 'event')
      .leftJoinAndSelect('report.admin', 'admin')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .where('report.id = :reportId', { reportId })
      .getOne();

    if (!report) {
      throw new NotFoundException('Signalement non trouvé');
    }

    return {
      id: report.id,
      type: report.type,
      description: report.description,
      status: report.status,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      reporter: {
        id: report.reporter.id,
        firstName: report.reporter.firstName,
        lastName: report.reporter.lastName,
        email: report.reporter.email,
      },
      event: {
        id: report.event.id,
        title: report.event.title,
        organizerId: report.event.organizerId,
        organizerName: `${report.event.organizer?.firstName} ${report.event.organizer?.lastName}`,
      },
      adminNotes: report.adminNotes,
      admin: report.admin ? {
        id: report.admin.id,
        firstName: report.admin.firstName,
        lastName: report.admin.lastName,
      } : undefined,
    };
  }

  async resolveReport(
    reportId: string,
    adminId: string,
    resolveReportDto: ResolveReportDto
  ): Promise<{ message: string }> {
    const report = await this.reportRepository.findOne({
      where: { id: reportId },
      relations: ['event'],
    });

    if (!report) {
      throw new NotFoundException('Signalement non trouvé');
    }

    if (report.status !== ReportStatus.PENDING) {
      throw new BadRequestException('Ce signalement a déjà été traité');
    }

    // Mettre à jour le signalement
    report.status = resolveReportDto.status;
    report.adminId = adminId;
    report.adminNotes = resolveReportDto.adminNotes;

    await this.reportRepository.save(report);

    // Si le signalement est résolu (action prise), on peut masquer l'événement
    if (resolveReportDto.status === ReportStatus.RESOLVED) {
      // Compter le nombre de signalements résolus pour cet événement
      const resolvedReportsCount = await this.reportRepository.count({
        where: {
          eventId: report.eventId,
          status: ReportStatus.RESOLVED,
        },
      });

      // Si 3 signalements ou plus sont résolus, masquer l'événement automatiquement
      if (resolvedReportsCount >= 3) {
        await this.eventRepository.update(
          { id: report.eventId },
          { isActive: false }
        );
        
        return {
          message: 'Signalement traité. L\'événement a été automatiquement masqué suite à plusieurs signalements.',
        };
      }
    }

    const statusMessage = resolveReportDto.status === ReportStatus.RESOLVED 
      ? 'résolu (action prise)' 
      : 'rejeté (aucune action nécessaire)';

    return {
      message: `Signalement ${statusMessage} avec succès.`,
    };
  }

  async getReportStats(): Promise<{
    total: number;
    pending: number;
    resolved: number;
    dismissed: number;
    byType: Record<string, number>;
  }> {
    const [total, pending, resolved, dismissed] = await Promise.all([
      this.reportRepository.count(),
      this.reportRepository.count({ where: { status: ReportStatus.PENDING } }),
      this.reportRepository.count({ where: { status: ReportStatus.RESOLVED } }),
      this.reportRepository.count({ where: { status: ReportStatus.DISMISSED } }),
    ]);

    // Statistiques par type
    const typeStats = await this.reportRepository
      .createQueryBuilder('report')
      .select('report.type', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('report.type')
      .getRawMany();

    const byType = typeStats.reduce((acc, stat) => {
      acc[stat.type] = parseInt(stat.count);
      return acc;
    }, {});

    return {
      total,
      pending,
      resolved,
      dismissed,
      byType,
    };
  }
}