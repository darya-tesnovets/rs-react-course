import type { ChangeEvent } from 'react';
import type { Units } from '../weatherTypes';

interface UnitsSelectProps {
  value: Units;
  onChange: (units: Units) => void;
}

export function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const selectedUnits = event.currentTarget.value;
    if (selectedUnits === 'metric' || selectedUnits === 'imperial') {
      onChange(selectedUnits);
    }
  }

  return (
    <div className="search-field">
      <label htmlFor="units">Units</label>
      <select id="units" name="units" value={value} onChange={handleChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </div>
  );
}
