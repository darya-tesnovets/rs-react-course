import { formatTemp, getWeatherDescription } from '../weatherFormat';
import type { SearchResult } from '../weatherTypes';

interface WeatherCardProps {
  result: SearchResult;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherCard({ result, isSaved, onSave }: WeatherCardProps) {
  return (
    <article className="weather-card" aria-labelledby="weather-card-title">
      <h2 id="weather-card-title">{result.name}</h2>
      <p className="weather-card__temperature">{formatTemp(result.weather.tempC, result.units)}</p>
      <p className="weather-card__description">{getWeatherDescription(result.weather.code)}</p>
      <button className="button button--primary" type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </article>
  );
}
