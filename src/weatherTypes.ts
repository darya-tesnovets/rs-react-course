export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SearchRequest {
  city: string;
  units: Units;
}

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

export interface SearchResult extends City {
  units: Units;
  weather: Weather;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
