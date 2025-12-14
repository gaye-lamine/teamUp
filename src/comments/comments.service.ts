import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
import { Event } from '../events/entities/event.entity';
import { CreateCommentDto } from './dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
  ) {}

  async create(eventId: string, authorId: string, createCommentDto: CreateCommentDto) {
    // Vérifier que l'événement existe et est actif
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    // Créer le commentaire
    const comment = this.commentRepository.create({
      eventId,
      authorId,
      content: createCommentDto.content.trim(),
    });

    const savedComment = await this.commentRepository.save(comment);

    // Récupérer le commentaire avec l'auteur pour la réponse
    return this.findOneWithAuthor(savedComment.id);
  }

  async findByEvent(eventId: string, page = 1, limit = 20) {
    // Vérifier que l'événement existe
    const event = await this.eventRepository.findOne({
      where: { id: eventId, isActive: true },
    });

    if (!event) {
      throw new NotFoundException('Événement non trouvé');
    }

    const skip = (page - 1) * limit;

    const [comments, total] = await this.commentRepository.findAndCount({
      where: { eventId, isActive: true },
      relations: ['author'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      comments: comments.map(comment => this.formatCommentResponse(comment)),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async remove(commentId: string, userId: string, userRole: string) {
    const comment = await this.commentRepository.findOne({
      where: { id: commentId, isActive: true },
      relations: ['author', 'event'],
    });

    if (!comment) {
      throw new NotFoundException('Commentaire non trouvé');
    }

    // Vérifier les permissions : auteur du commentaire, organisateur de l'événement, ou admin
    const canDelete = 
      comment.authorId === userId || // Auteur du commentaire
      comment.event.organizerId === userId || // Organisateur de l'événement
      userRole === 'admin'; // Administrateur

    if (!canDelete) {
      throw new ForbiddenException('Vous n\'êtes pas autorisé à supprimer ce commentaire');
    }

    // Soft delete
    comment.isActive = false;
    await this.commentRepository.save(comment);

    return { message: 'Commentaire supprimé avec succès' };
  }

  private async findOneWithAuthor(id: string) {
    const comment = await this.commentRepository.findOne({
      where: { id, isActive: true },
      relations: ['author'],
    });

    if (!comment) {
      throw new NotFoundException('Commentaire non trouvé');
    }

    return this.formatCommentResponse(comment);
  }

  private formatCommentResponse(comment: Comment) {
    return {
      id: comment.id,
      content: comment.content,
      author: {
        id: comment.author.id,
        firstName: comment.author.firstName,
        lastName: comment.author.lastName,
        pseudo: comment.author.pseudo,
        profilePicture: comment.author.profilePicture,
      },
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString(),
    };
  }
}