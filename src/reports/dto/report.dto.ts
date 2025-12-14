import { IsEnum, IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ReportType, ReportStatus } from '../entities/report.entity';

export class CreateReportDto {
  @ApiProperty({ 
    description: 'Type de signalement',
    enum: ReportType,
    example: ReportType.SPAM
  })
  @IsEnum(ReportType)
  type: ReportType;

  @ApiProperty({ 
    description: 'Description détaillée du problème (optionnel)',
    maxLength: 500,
    required: false
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'La description ne peut pas dépasser 500 caractères' })
  description?: string;
}

export class ResolveReportDto {
  @ApiProperty({ 
    description: 'Nouveau statut du signalement',
    enum: [ReportStatus.RESOLVED, ReportStatus.DISMISSED]
  })
  @IsEnum([ReportStatus.RESOLVED, ReportStatus.DISMISSED])
  status: ReportStatus.RESOLVED | ReportStatus.DISMISSED;

  @ApiProperty({ 
    description: 'Notes de l\'administrateur',
    maxLength: 1000,
    required: false
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  adminNotes?: string;
}

export class ReportResponseDto {
  @ApiProperty({ description: 'ID du signalement' })
  id: string;

  @ApiProperty({ description: 'Type de signalement', enum: ReportType })
  type: ReportType;

  @ApiProperty({ description: 'Description du problème' })
  description: string;

  @ApiProperty({ description: 'Statut du signalement', enum: ReportStatus })
  status: ReportStatus;

  @ApiProperty({ description: 'Date de création' })
  createdAt: Date;

  @ApiProperty({ description: 'Date de mise à jour' })
  updatedAt: Date;

  @ApiProperty({ description: 'Informations du rapporteur' })
  reporter: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };

  @ApiProperty({ description: 'Informations de l\'événement signalé' })
  event: {
    id: string;
    title: string;
    organizerId: string;
    organizerName: string;
  };

  @ApiProperty({ description: 'Notes de l\'administrateur', required: false })
  adminNotes?: string;

  @ApiProperty({ description: 'Informations de l\'administrateur qui a traité', required: false })
  admin?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}