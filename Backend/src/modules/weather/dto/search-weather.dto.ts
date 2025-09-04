// src/weather/dto/search-weather.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class SearchWeatherDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  city!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['standard', 'metric', 'imperial'])
  units?: 'standard' | 'metric' | 'imperial' = 'metric';
}
