import { OFFICIAL_LINKS } from '../../data/qc';
import { getWeather } from '../../lib/live';
import { useAsync } from '../../lib/useAsync';

export default function WeatherMap() {
  const weather = useAsync(getWeather);
  return (
    <section className="section" aria-labelledby="weather-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="weather-heading">Weather in Quezon City</h2>
          <span className="section-sub">Live from Open-Meteo · City Hall area, Diliman</span>
        </div>
        <div className="two-col">
          <div className="card weather-card" aria-busy={weather.loading || undefined}>
            {weather.loading && (
              <div aria-label="Loading weather">
                <span className="skeleton-line weather-skel-temp" />
                <span className="skeleton-line" style={{ width: '70%' }} />
                <span className="skeleton-line" style={{ width: '85%' }} />
                <span className="skeleton-line" style={{ width: '60%' }} />
                <span className="skeleton-line" style={{ width: '90%' }} />
                <span className="visually-hidden">Loading weather…</span>
              </div>
            )}
            {weather.error && (
              <p role="alert">
                Weather is unavailable right now. For official advisories, check{' '}
                <a href={OFFICIAL_LINKS.disasterOffice} target="_blank" rel="noreferrer">
                  QCDRRMO
                </a>
                .
              </p>
            )}
            {weather.data && (
              <>
                <p className="weather-now">
                  <span className="weather-temp">{Math.round(weather.data.tempC)}°C</span>
                  <span>
                    {weather.data.label} · Humidity {weather.data.humidity}% · Wind{' '}
                    {Math.round(weather.data.windKmh)} km/h
                  </span>
                </p>
                <ul className="weather-days">
                  {weather.data.daily.slice(0, 4).map((d) => (
                    <li key={d.date}>
                      <strong>
                        {new Intl.DateTimeFormat('en-PH', { weekday: 'short' }).format(
                          new Date(`${d.date}T00:00:00`),
                        )}
                      </strong>
                      <span>{d.label}</span>
                      <span>
                        {Math.round(d.maxC)}° / {Math.round(d.minC)}°
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="stat-note">Updates from Open-Meteo (Asia/Manila). For flood and storm advisories, rely on QCDRRMO and Helpline 122.</p>
              </>
            )}
          </div>
          <iframe
            className="map-frame"
            title="Map of Quezon City Hall, Diliman"
            loading="lazy"
            src="https://www.openstreetmap.org/export/embed.html?bbox=121.0100%2C14.6300%2C121.0800%2C14.6800&layer=mapnik&marker=14.6509%2C121.0486"
          />
        </div>
      </div>
    </section>
  );
}
