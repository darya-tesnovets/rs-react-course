import type { SavedLocation, Weather } from './weatherTypes';

export type LocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'fetchStart'; id: string }
  | { type: 'fetchSuccess'; id: string; weather: Weather }
  | { type: 'fetchError'; id: string; error: string };

function update(
  locations: SavedLocation[],
  id: string,
  changes: Partial<SavedLocation>,
): SavedLocation[] {
  return locations.map((location) => (location.id === id ? { ...location, ...changes } : location));
}

export function locationsReducer(
  locations: SavedLocation[],
  action: LocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add':
      if (locations.some((location) => location.id === action.location.id)) {
        return locations;
      }
      return [...locations, action.location];
    case 'remove':
      return locations.filter((location) => location.id !== action.id);
    case 'fetchStart':
      return update(locations, action.id, {
        status: 'loading',
        error: undefined,
      });
    case 'fetchSuccess':
      return update(locations, action.id, {
        status: 'success',
        weather: action.weather,
        error: undefined,
      });
    case 'fetchError':
      return update(locations, action.id, {
        status: 'error',
        error: action.error,
      });
  }
}
