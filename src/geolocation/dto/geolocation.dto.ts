import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DetectLocationResponseDto {
  @ApiProperty({ description: 'Ville détectée via IP' })
  detectedCity: string;

  @ApiProperty({ description: 'Ville suggérée parmi les villes supportées' })
  suggestedCity: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    isSupported: boolean;
    defaultRadius: number;
  };

  @ApiProperty({ description: 'Liste de toutes les villes supportées' })
  allSupportedCities: Array<{
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    isSupported: boolean;
    defaultRadius: number;
  }>;

  @ApiProperty({ description: 'Niveau de confiance de la détection', enum: ['high', 'medium', 'low'] })
  confidence: 'high' | 'medium' | 'low';
}

export class SetCityDto {
  @ApiProperty({ description: 'Nom de la ville à définir' })
  @IsString()
  cityName: string;

  @ApiProperty({ description: 'Coordonnées précises (optionnel)', required: false })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({ description: 'Coordonnées précises (optionnel)', required: false })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({ description: 'Accepter la géolocalisation précise', required: false })
  @IsOptional()
  @IsBoolean()
  enablePreciseLocation?: boolean;
}

export class SetCityResponseDto {
  @ApiProperty({ description: 'Ville définie avec succès' })
  success: boolean;

  @ApiProperty({ description: 'Informations de la ville définie' })
  cityInfo: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
    isSupported: boolean;
    defaultRadius: number;
  };

  @ApiProperty({ description: 'Message informatif' })
  message: string;
}