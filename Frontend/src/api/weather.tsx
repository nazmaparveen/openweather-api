// src/api/weather.ts
import { apiClients } from "../config/apiClients";

// --- DTOs (aligned with backend) ---
export interface SearchWeatherDto {
  city: string;
}

export interface PaginationDto {
  page?: number;
  limit?: number;
}

// --- Weather APIs ---

// POST /weather/search → fetch from OpenWeather + store snapshot
export const searchWeatherAPI = (data: SearchWeatherDto): Promise<any> => {
  return apiClients("/weather/search", "POST", data);
};

// GET /weather → paginated list of stored snapshots
export const listWeatherSnapshotsAPI = (params: PaginationDto = {}): Promise<any> => {
  return apiClients("/weather", "GET", params);
};

// GET /weather/:id → single snapshot by ID
export const getWeatherSnapshotAPI = (id: number): Promise<any> => {
  return apiClients(`/weather/${id}`, "GET");
};

// GET /weather/searches → paginated list of searches w/ latest snapshot
export const listWeatherSearchesAPI = (params: PaginationDto = {}): Promise<any> => {
  return apiClients("/weather/searches", "GET", params);
};
