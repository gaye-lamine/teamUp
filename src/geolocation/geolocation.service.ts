import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

interface IPLocationResponse {
  city: string;
  country: string;
  countryCode: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface CityInfo {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  isSupported: boolean;
  defaultRadius: number;
}

@Injectable()
export class GeolocationService {
  private readonly logger = new Logger(GeolocationService.name);

  // Villes pilotes supportées selon le cahier des charges
  private readonly supportedCities: CityInfo[] = [
    {
      name: 'Paris',
      country: 'France',
      latitude: 48.8566,
      longitude: 2.3522,
      isSupported: true,
      defaultRadius: 10, // 0-10 km selon le cahier des charges
    },
    {
      name: 'Dakar',
      country: 'Sénégal',
      latitude: 14.6928,
      longitude: -17.4467,
      isSupported: true,
      defaultRadius: 10, // 0-10 km selon le cahier des charges
    },
    {
      name: 'Nice',
      country: 'France',
      latitude: 43.7102,
      longitude: 7.2620,
      isSupported: true,
      defaultRadius: 20, // 0-20 km selon le cahier des charges
    },
    {
      name: 'Grasse',
      country: 'France',
      latitude: 43.6584,
      longitude: 6.9225,
      isSupported: true,
      defaultRadius: 20, // 0-20 km selon le cahier des charges
    },
  ];

  async detectLocationFromIP(ip: string): Promise<{
    detectedCity: string;
    suggestedCity: CityInfo;
    allSupportedCities: CityInfo[];
    confidence: 'high' | 'medium' | 'low';
  }> {
    try {
      // Pour le MVP, on utilise un service gratuit de géolocalisation IP
      // En production, utiliser un service plus fiable comme MaxMind ou IPStack
      
      this.logger.log(`Detecting location for IP: ${ip}`);

      let locationData: IPLocationResponse;

      // Utiliser le service de géolocalisation IP réel
      try {
        // Pour les IPs locales, utiliser l'IP publique du serveur
        const targetIP = (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) 
          ? '' // IP vide = IP publique du serveur
          : ip;

        this.logger.log(`Detecting real location for IP: ${targetIP || 'public IP'}`);
        
        const response = await axios.get(`http://ip-api.com/json/${targetIP}`, {
          timeout: 5000,
        });
        
        if (response.data.status === 'success') {
          locationData = {
            city: response.data.city,
            country: response.data.country,
            countryCode: response.data.countryCode,
            region: response.data.regionName,
            latitude: response.data.lat,
            longitude: response.data.lon,
          };
          
          this.logger.log(`Real location detected: ${locationData.city}, ${locationData.country}`);
        } else {
          throw new Error(`IP geolocation failed: ${response.data.message || 'Unknown error'}`);
        }
      } catch (error) {
        this.logger.error(`IP geolocation service error: ${error.message}`);
        throw new Error('Impossible de détecter votre localisation. Veuillez sélectionner votre ville manuellement.');
      }

      // Trouver la ville supportée la plus proche
      const suggestedCity = this.findNearestSupportedCity(
        locationData.latitude,
        locationData.longitude,
        locationData.city
      );

      // Déterminer le niveau de confiance
      let confidence: 'high' | 'medium' | 'low' = 'low';
      
      if (locationData.city.toLowerCase() === suggestedCity.name.toLowerCase()) {
        confidence = 'high';
      } else if (locationData.country === suggestedCity.country) {
        confidence = 'medium';
      }

      return {
        detectedCity: locationData.city,
        suggestedCity,
        allSupportedCities: this.supportedCities,
        confidence,
      };

    } catch (error) {
      this.logger.error(`Error detecting location: ${error.message}`);
      throw error; // Propager l'erreur pour que le client sache qu'il faut sélectionner manuellement
    }
  }

  getSupportedCities(): CityInfo[] {
    return this.supportedCities;
  }

  getCityInfo(cityName: string): CityInfo | null {
    return this.supportedCities.find(
      city => city.name.toLowerCase() === cityName.toLowerCase()
    ) || null;
  }

  validateCity(cityName: string): boolean {
    return this.supportedCities.some(
      city => city.name.toLowerCase() === cityName.toLowerCase()
    );
  }

  private findNearestSupportedCity(latitude: number, longitude: number, detectedCity?: string): CityInfo {
    // Si la ville détectée est dans nos villes supportées, la retourner directement
    if (detectedCity) {
      const exactMatch = this.supportedCities.find(
        city => city.name.toLowerCase() === detectedCity.toLowerCase()
      );
      if (exactMatch) {
        return exactMatch;
      }
    }

    // Sinon, trouver la ville supportée la plus proche géographiquement
    let nearestCity = this.supportedCities[0];
    let minDistance = this.calculateDistance(
      latitude, longitude,
      nearestCity.latitude, nearestCity.longitude
    );

    for (const city of this.supportedCities.slice(1)) {
      const distance = this.calculateDistance(
        latitude, longitude,
        city.latitude, city.longitude
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = city;
      }
    }

    return nearestCity;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    // Formule de Haversine pour calculer la distance entre deux points
    const R = 6371; // Rayon de la Terre en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
}