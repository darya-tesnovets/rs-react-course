import { render, screen } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import type { SavedLocation } from '../weatherTypes';
import { SavedItem } from './SavedItem';

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
  });
}

const location: SavedLocation = {
  id: '53.9,27.5667,metric',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5667,
  units: 'metric',
  weather: { tempC: 20, code: 2, fetchedAt: 1 },
  status: 'success',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SavedItem', () => {
  it('shows a loading state and disables refetch while refreshing', () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ current: { temperature_2m: 20, weather_code: 2 } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<SavedItem location={{ ...location, status: 'loading' }} dispatch={vi.fn()} />);

    expect(screen.getByText('Refreshing…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch Minsk' })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows the refetch error to the user', () => {
    render(
      <SavedItem
        location={{ ...location, status: 'error', error: 'Weather could not be loaded.' }}
        dispatch={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Weather could not be loaded.');
  });
});
