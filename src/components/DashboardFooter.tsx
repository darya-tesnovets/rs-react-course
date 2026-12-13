import { ErrorTestButton } from './ErrorTestButton';

export function DashboardFooter() {
  return (
    <footer className="dashboard-footer">
      <p>Weather data by Open-Meteo</p>
      <ErrorTestButton />
    </footer>
  );
}
