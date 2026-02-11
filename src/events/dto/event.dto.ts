import { IsString, IsDateString, IsNumber, IsOptional, IsBoolean, IsArray, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateEventDto {
  // Étape 1 - Informations
  @ApiProperty({ example: 'Sortie vélo à Paris' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'Une belle sortie vélo dans Paris pour découvrir la ville' })
  @IsString()
  description: string;

  @ApiPropertyOptional({ example: ['vélo', 'sport', 'paris'] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  // Étape 2 - Date et lieu
  @ApiProperty({ example: '2024-02-15T14:00:00Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2024-02-15T17:00:00Z' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ example: '1 Place de la Bastille, 75004 Paris' })
  @IsString()
  address: string;

  @ApiProperty({ example: 'Paris' })
  @IsString()
  city: string;

  @ApiPropertyOptional({ example: 48.8566 })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ example: 2.3522 })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  // Étape 3 - Règles
  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(1)
  @Max(1000)
  @Type(() => Number)
  maxCapacity: number;

  @ApiPropertyOptional({ example: 18 })
  @IsOptional()
  @IsNumber()
  @Min(13)
  @Max(100)
  @Type(() => Number)
  minAge?: number;

  @ApiPropertyOptional({ example: 65 })
  @IsOptional()
  @IsNumber()
  @Min(13)
  @Max(100)
  @Type(() => Number)
  maxAge?: number;

  @ApiPropertyOptional({ example: 'Tenue de sport recommandée' })
  @IsOptional()
  @IsString()
  dressCode?: string;

  @ApiPropertyOptional({ example: 'Vélo, casque, bouteille d\'eau' })
  @IsOptional()
  @IsString()
  materialTobring?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isOfficial?: boolean;
}

export class UpdateEventDto {
  @ApiPropertyOptional({ example: 'Sortie vélo à Paris (modifié)' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ example: 'Description mise à jour' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: ['vélo', 'sport'] })
  @IsOptional()
  @IsArray()
  tags?: string[];

  @ApiPropertyOptional({ example: '2024-02-15T15:00:00Z' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2024-02-15T18:00:00Z' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ example: '2 Place de la Bastille, 75004 Paris' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  @Type(() => Number)
  maxCapacity?: number;

  @ApiPropertyOptional({ example: 'Tenue décontractée' })
  @IsOptional()
  @IsString()
  dressCode?: string;

  @ApiPropertyOptional({ example: 'Vélo et casque obligatoires' })
  @IsOptional()
  @IsString()
  materialTobring?: string;
}