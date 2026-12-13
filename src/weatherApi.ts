import type { City, Weather } from './weatherTypes';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function fetchJson(url: string, errorMessage: string): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Could not reach the weather service. Check your connection.');
  }

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  try {
    const data: unknown = await response.json();
    return data;
  } catch {
    throw new Error('Weather service returned an invalid response. Please try again.');
  }
}

function parseFirstCity(value: unknown): City | null {
  if (!isRecord(value) || !Array.isArray(value.results)) {
    return null;
  }

  const firstResult: unknown = value.results[0];
  if (
    !isRecord(firstResult) ||
    typeof firstResult.name !== 'string' ||
    typeof firstResult.latitude !== 'number' ||
    typeof firstResult.longitude !== 'number'
  ) {
    return null;
  }

  return {
    name: firstResult.name,
    latitude: firstResult.latitude,
    longitude: firstResult.longitude,
  };
}

function parseWeather(value: unknown): Weather | null {
  if (!isRecord(value) || !isRecord(value.current)) {
    return null;
  }

  const { temperature_2m: tempC, weather_code: code } = value.current;
  if (typeof tempC !== 'number' || typeof code !== 'number') {
    return null;
  }

  return { tempC, code, fetchedAt: Date.now() };
}

export async function findCity(name: string): Promise<City> {
  const geocodingUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
  geocodingUrl.search = new URLSearchParams({
    name,
    count: '1',
    language: 'en',
    format: 'json',
  }).toString();

  const geocodingData = await fetchJson(
    geocodingUrl.toString(),
    'City search failed. Please try again.',
  );
  const coordinates = parseFirstCity(geocodingData);

  if (!coordinates) {
    throw new Error(`Could not find "${name}". Check the spelling and try again.`);
  }

  return coordinates;
}

export async function getWeather(latitude: number, longitude: number): Promise<Weather> {
  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  }).toString();

  const forecastData = await fetchJson(
    forecastUrl.toString(),
    'Weather could not be loaded. Please try again.',
  );
  const weather = parseWeather(forecastData);

  if (!weather) {
    throw new Error('Weather service returned an unexpected response. Please try again.');
  }

  return weather;
}
