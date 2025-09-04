// src/weather/weather.service.ts
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { SearchWeatherDto } from './dto/search-weather.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class WeatherService {
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5/weather';

  constructor(private readonly prisma: PrismaService) {}

  async searchAndSave(dto: SearchWeatherDto) {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    console.log('Loaded API Key:', `370f7cc8244a87790f8def267a314b23`); // 👈 Debug log

    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENWEATHER_API_KEY is not configured',
      );
    }

    try {
      const url = `${this.baseUrl}?q=${encodeURIComponent(
        dto.city,
      )}&units=${dto.units || 'metric'}&appid=${apiKey}`;
      const { data } = await axios.get(url, { timeout: 10_000 });

      const normalized = {
        city: data.name ?? dto.city,
        country: data.sys?.country ?? null,
        lat: data.coord?.lat ?? null,
        lon: data.coord?.lon ?? null,
        temp: data.main?.temp ?? null,
        feelsLike: data.main?.feels_like ?? null,
        humidity: data.main?.humidity ?? null,
        weather: data.weather?.[0]?.main ?? null,
        description: data.weather?.[0]?.description ?? null,
        windSpeed: data.wind?.speed ?? null,
      };

      const search = await this.prisma.weatherSearch.create({
        data: {
          query: dto.city,
          units: dto.units || 'metric',
        },
      });

      const snapshot = await this.prisma.weatherSnapshot.create({
        data: {
          searchId: search.id,
          ...normalized,
          raw: data,
        },
      });

      return { search, snapshot };
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const message =
          err.response?.data?.message ||
          err.response?.data?.cod ||
          err.message ||
          'OpenWeather API error';

        if (status === 401) {
          throw new UnauthorizedException(
            `Invalid API key for OpenWeather: ${message}`,
          );
        }
        if (status === 404) {
          throw new NotFoundException(`City not found: ${dto.city}`);
        }

        throw new InternalServerErrorException(`OpenWeather failed: ${message}`);
      }

      throw new InternalServerErrorException('Unexpected error');
    }
  }

  async listSnapshots(page = 1, limit = 10) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.weatherSnapshot.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.weatherSnapshot.count(),
    ]);
    return {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      items,
    };
  }

  async getSnapshot(id: number) {
    const snap = await this.prisma.weatherSnapshot.findUnique({
      where: { id },
    });
    if (!snap) throw new NotFoundException(`Snapshot ${id} not found`);
    return snap;
  }

  async listSearches(page = 1, limit = 10) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.weatherSearch.findMany({
        orderBy: { createdAt: 'desc' },
        include: { snapshots: { orderBy: { createdAt: 'desc' }, take: 1 } },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.weatherSearch.count(),
    ]);
    return {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      items,
    };
  }
}
