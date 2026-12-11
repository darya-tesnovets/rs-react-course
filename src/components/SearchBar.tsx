import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import type { Units } from '../weatherTypes';

interface SearchBarProps {
  loading: boolean;
  onSearch: (city: string, units: Units) => void;
}

export function SearchBar({ loading, onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedCity = city.trim();

    if (!trimmedCity || loading) {
      return;
    }

    onSearch(trimmedCity, units);
  }

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.currentTarget.value;
    if (value === 'metric' || value === 'imperial') {
      setUnits(value);
    }
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="search-field search-field--city">
        <label htmlFor="city-search">City</label>
        <input
          id="city-search"
          name="city"
          type="search"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
      </div>

      <div className="search-field">
        <label htmlFor="units">Units</label>
        <select id="units" name="units" value={units} onChange={handleUnitsChange}>
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
      </div>

      <button
        className="button button--primary"
        type="submit"
        disabled={loading || city.trim().length === 0}
      >
        {loading ? 'Searching…' : 'Search'}
      </button>
    </form>
  );
}
