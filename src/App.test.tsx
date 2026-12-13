import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi } from 'vitest';
import { App } from './App';

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockWeatherResponses(temperatures: number[]) {
  const fetchMock = vi.fn<typeof fetch>();
  fetchMock.mockResolvedValueOnce(
    jsonResponse({
      results: [{ name: 'Minsk', latitude: 53.9, longitude: 27.5667 }],
    }),
  );

  for (const temperature of temperatures) {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        current: { temperature_2m: temperature, weather_code: 2 },
      }),
    );
  }

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('shows a fallback after a render error and recovers on retry', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<App />);
      await user.click(screen.getByRole('button', { name: /trigger error/iu }));

      expect(screen.getByRole('heading', { name: /something went wrong/iu })).toBeInTheDocument();
      expect(consoleError).toHaveBeenCalled();

      await user.click(screen.getByRole('button', { name: /try again/iu }));

      expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    } finally {
      consoleError.mockRestore();
    }
  });
});

describe('Search behavior', () => {
  it('shows loading and the searched city in the selected units', async () => {
    const user = userEvent.setup();
    const geocodingResponse = createDeferred<Response>();
    const fetchMock = vi.fn<typeof fetch>();
    fetchMock.mockReturnValueOnce(geocodingResponse.promise);
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ current: { temperature_2m: 20, weather_code: 2 } }),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await user.type(screen.getByRole('searchbox', { name: 'City' }), ' Minsk ');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByText('Loading…')).toBeInTheDocument();

    await act(async () => {
      geocodingResponse.resolve(
        jsonResponse({
          results: [{ name: 'Minsk', latitude: 53.9, longitude: 27.5667 }],
        }),
      );
      await geocodingResponse.promise;
    });

    expect(await screen.findByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();

    const geocodingUrl = new URL(String(fetchMock.mock.calls[0][0]));
    expect(geocodingUrl.searchParams.get('name')).toBe('Minsk');
  });

  it('shows a readable error when the city cannot be found', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({ results: [] }));
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Atlantis');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not find "Atlantis". Check the spelling and try again.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('Saved locations behavior', () => {
  it('saves, refetches, and removes a location', async () => {
    const user = userEvent.setup();
    const fetchMock = mockWeatherResponses([20, 15]);

    render(<App />);
    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('20°C')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save location' }));

    const savedList = screen.getByRole('list');
    expect(within(savedList).getByText('Minsk')).toBeInTheDocument();
    await user.click(within(savedList).getByRole('button', { name: 'Refetch Minsk' }));

    expect(await within(savedList).findByText('15°C')).toBeInTheDocument();
    await user.click(within(savedList).getByRole('button', { name: 'Remove Minsk' }));

    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
