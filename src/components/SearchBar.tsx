import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { CitySearchInput } from './CitySearchInput';
import { UnitsSelect } from './UnitsSelect';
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

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <CitySearchInput value={city} onChange={setCity} />

      <UnitsSelect value={units} onChange={setUnits} />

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
