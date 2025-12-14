import { Controller, Get, Post, Body, Req, Res, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { GeolocationService } from './geolocation.service';
import { DetectLocationResponseDto, SetCityDto, SetCityResponseDto } from './dto/geolocation.dto';

@ApiTags('Géolocalisation')
@Controller('geolocation')
export class GeolocationController {
  private readonly logger = new Logger(GeolocationController.name);

  constructor(private readonly geolocationService: GeolocationService) {}

  @Get('detect')
  @ApiOperation({ summary: 'Détecter la ville via IP' })
  @ApiResponse({ 
    status: 200, 
    description: 'Ville détectée avec succès',
    type: DetectLocationResponseDto 
  })
  async detectLocation(
    @Req() request: Request,
    @Res() response: Response
  ): Promise<void> {
    try {
      // Récupérer l'IP du client
      const clientIP = this.getClientIP(request);
      this.logger.log(`Detecting location for IP: ${clientIP}`);

      // Détecter la localisation
      const locationData = await this.geolocationService.detectLocationFromIP(clientIP);

      // Message informatif selon le niveau de confiance
      let infoMessage = '';
      switch (locationData.confidence) {
        case 'high':
          infoMessage = `Nous avons détecté que vous êtes à ${locationData.suggestedCity.name}. Cette information nous aide à vous proposer des événements près de chez vous.`;
          break;
        case 'medium':
          infoMessage = `Nous suggérons ${locationData.suggestedCity.name} comme ville la plus proche. Vous pouvez la modifier si nécessaire.`;
          break;
        case 'low':
          infoMessage = `Nous n'avons pas pu détecter votre ville précisément. Nous vous proposons ${locationData.suggestedCity.name} par défaut, mais vous pouvez la changer.`;
          break;
      }

      // Définir un cookie avec la ville suggérée (persistance session)
      response.cookie('teamup_city', locationData.suggestedCity.name, {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 jours
        httpOnly: false, // Accessible côté client pour modification
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      response.json({
        ...locationData,
        infoMessage,
        cookieSet: true
      });

    } catch (error) {
      this.logger.error(`Error detecting location: ${error.message}`);
      response.status(500).json({
        error: 'Erreur lors de la détection de localisation',
        message: 'Impossible de détecter votre ville. Veuillez la sélectionner manuellement.'
      });
    }
  }

  @Post('set-city')
  @ApiOperation({ summary: 'Définir manuellement la ville' })
  @ApiResponse({ 
    status: 200, 
    description: 'Ville définie avec succès',
    type: SetCityResponseDto 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Ville non supportée' 
  })
  async setCity(
    @Body() setCityDto: SetCityDto,
    @Res() response: Response
  ): Promise<void> {
    try {
      // Valider que la ville est supportée
      if (!this.geolocationService.validateCity(setCityDto.cityName)) {
        response.status(400).json({
          success: false,
          error: 'Ville non supportée',
          message: `La ville "${setCityDto.cityName}" n'est pas encore disponible sur TeamUp.`,
          supportedCities: this.geolocationService.getSupportedCities().map(city => city.name)
        });
        return;
      }

      // Récupérer les informations de la ville
      const cityInfo = this.geolocationService.getCityInfo(setCityDto.cityName);

      // Mettre à jour le cookie
      response.cookie('teamup_city', setCityDto.cityName, {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 jours
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      // Si des coordonnées précises sont fournies, les stocker aussi
      if (setCityDto.latitude && setCityDto.longitude) {
        response.cookie('teamup_precise_location', JSON.stringify({
          latitude: setCityDto.latitude,
          longitude: setCityDto.longitude,
          enabled: setCityDto.enablePreciseLocation || false
        }), {
          maxAge: 30 * 24 * 60 * 60 * 1000,
          httpOnly: false,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax'
        });
      }

      response.json({
        success: true,
        cityInfo,
        message: `Ville définie sur ${setCityDto.cityName}. Vous verrez maintenant les événements de cette zone en priorité.`,
        preciseLocationEnabled: setCityDto.enablePreciseLocation || false
      });

    } catch (error) {
      this.logger.error(`Error setting city: ${error.message}`);
      response.status(500).json({
        success: false,
        error: 'Erreur lors de la définition de la ville',
        message: 'Une erreur est survenue. Veuillez réessayer.'
      });
    }
  }

  @Get('cities')
  @ApiOperation({ summary: 'Lister toutes les villes supportées' })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des villes supportées' 
  })
  getSupportedCities() {
    return {
      cities: this.geolocationService.getSupportedCities(),
      message: 'TeamUp est actuellement disponible dans ces villes pilotes.'
    };
  }

  private getClientIP(request: Request): string {
    // Récupérer l'IP réelle du client en tenant compte des proxies
    const forwarded = request.headers['x-forwarded-for'] as string;
    const realIP = request.headers['x-real-ip'] as string;
    const remoteAddress = request.connection?.remoteAddress || request.socket?.remoteAddress;

    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    
    if (realIP) {
      return realIP;
    }

    return remoteAddress || '127.0.0.1';
  }
}