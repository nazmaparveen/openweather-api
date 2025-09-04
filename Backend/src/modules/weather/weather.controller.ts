// src/weather/weather.controller.ts
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Body,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { WeatherService } from './weather.service';
import { SearchWeatherDto } from './dto/search-weather.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('weather')
@Controller('weather')
export class WeatherController {
  constructor(private readonly service: WeatherService) {}

  @Post('search')
  @ApiOperation({ summary: 'Fetch current weather by city and store snapshot' })
  @ApiCreatedResponse({ description: 'Search + snapshot created' })
  @ApiBadRequestResponse({ description: 'Validation error' })
  async search(@Body() dto: SearchWeatherDto) {
    return this.service.searchAndSave(dto);
  }

 @Get()
  @ApiOperation({ summary: 'List stored weather snapshots (paginated)' })
  @ApiOkResponse({ description: 'Paginated list of snapshots' })
  async list(@Query() { page, limit }: PaginationDto) {
    // Ensure defaults so you don’t get 500 errors with limit=0
    const safePage = page && page > 0 ? page : 1;
    const safeLimit = limit && limit > 0 ? limit : 6;

    return this.service.listSnapshots(safePage, safeLimit);
  }

  @Get('searches')
  @ApiOperation({ summary: 'List search requests with latest snapshot (paginated)' })
  @ApiOkResponse({ description: 'Paginated list of searches' })
  async listSearches(@Query() { page, limit }: PaginationDto) {
    const safePage = page && page > 0 ? page : 1;
    const safeLimit = limit && limit > 0 ? limit : 6;

    return this.service.listSearches(safePage, safeLimit);
  }


  @Get(':id')
  @ApiOperation({ summary: 'Get a single stored weather snapshot by id' })
  @ApiOkResponse({ description: 'Snapshot found' })
  @ApiNotFoundResponse({ description: 'Snapshot not found' })
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.getSnapshot(id);
  }
}
