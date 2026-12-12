import type { ChangeEvent } from 'react';

interface CitySearchInputProps {
  value: string;
  onChange: (city: string) => void;
}

export function CitySearchInput({ value, onChange }: CitySearchInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.currentTarget.value);
  }

  return (
    <div className="search-field search-field--city">
      <label htmlFor="city-search">City</label>
      <input id="city-search" name="city" type="search" value={value} onChange={handleChange} />
    </div>
  );
}
