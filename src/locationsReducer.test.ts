import { locationsReducer } from './locationsReducer';
import type { SavedLocation, Weather } from './weatherTypes';

const location: SavedLocation = {
  id: 'minsk',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5667,
  units: 'metric',
  status: 'idle',
};

const weather: Weather = {
  tempC: 12,
  code: 2,
  fetchedAt: 1_700_000_000,
};

describe('locationsReducer collection actions', () => {
  it('adds a location', () => {
    expect(locationsReducer([], { type: 'add', location })).toEqual([location]);
  });

  it('does not add a location twice', () => {
    const existing = [location];

    expect(locationsReducer(existing, { type: 'add', location })).toBe(existing);
  });

  it('removes a location', () => {
    expect(locationsReducer([location], { type: 'remove', id: 'minsk' })).toEqual([]);
  });
});

describe('locationsReducer fetch actions', () => {
  it('starts fetching and clears an old error', () => {
    const errorLocation = { ...location, status: 'error' as const, error: 'Old error' };

    expect(locationsReducer([errorLocation], { type: 'fetchStart', id: 'minsk' })[0]).toEqual({
      ...errorLocation,
      status: 'loading',
      error: undefined,
    });
  });

  it('stores fetched weather', () => {
    expect(
      locationsReducer([location], {
        type: 'fetchSuccess',
        id: 'minsk',
        weather,
      })[0],
    ).toEqual({
      ...location,
      status: 'success',
      weather,
      error: undefined,
    });
  });

  it('stores a fetch error', () => {
    expect(
      locationsReducer([location], {
        type: 'fetchError',
        id: 'minsk',
        error: 'Weather request failed',
      })[0],
    ).toEqual({
      ...location,
      status: 'error',
      error: 'Weather request failed',
    });
  });
});
