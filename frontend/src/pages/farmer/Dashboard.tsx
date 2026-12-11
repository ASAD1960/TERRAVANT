import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { WeatherForecast } from "../../types";
import { num } from "../../utils/format";

interface TrendData {
  days: number;
  series: { date: string; crop: number; disease: number; yield: number }[];
}

function forecastDay(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en", {
    weekday: "short",
    day: "numeric",
  });
}

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [selectedFieldId, setSelectedFieldId] = useState("");
  const fields = useFields();

  const trends = useQuery<TrendData>({
    queryKey: ["dashboard-trends", days],
    queryFn: () => api<TrendData>(`/analytics/trends?days=${days}`),
  });

  const mappedFields = (fields.data ?? []).filter(
    (field) => field.latitude != null && field.longitude != null,
  );
  const weatherField =
    mappedFields.find((field) => field.id === selectedFieldId) ??
    mappedFields[0];

  const weatherQuery = weatherField
    ? `?field_id=${weatherField.id}`
    : "";

  const weather = useQuery<WeatherForecast>({
    queryKey: ["dashboard-weather", weatherField?.id ?? "default"],
    queryFn: () => api<WeatherForecast>(`/weather/forecast${weatherQuery}`),
    enabled: fields.data !== undefined,
    retry: false,
  });

  const trendRows = (trends.data?.series ?? []).map((item) => ({
    ...item,
    total: item.crop + item.disease + item.yield,
  }));

  const current = weather.data?.current;
  const forecast = weather.data?.forecast ?? [];

  return (
    <div className="tv-dashboard tv-dashboard-v2">
      <header className="tv-dashboard-header tv-dashboard-editorial-header">
        <div>
          <p className="tv-dashboard-eyebrow">FARM INTELLIGENCE</p>
          <h1>Farm overview</h1>
          <p className="tv-dashboard-header-description">
            Weather conditions and recent decision activity across your operation.
          </p>
        </div>
        <Link to="/app/farms" className="tv-dashboard-manage-link">
          Manage farms <span aria-hidden="true">â†’</span>
        </Link>
      </header>
      <div className="tv-dashboard-v2-grid">
        <section className="tv-dashboard-panel tv-dashboard-v2-panel tv-dashboard-weather-panel">
          <div className="tv-weather-hero">
            <div className="tv-weather-hero-top">
              <div>
                <p className="tv-weather-kicker"><span className="tv-weather-kicker-icon" aria-hidden="true"><img src="/images/Field%20weather%20icon/weather-rain-cloud.png" alt="" /></span> <span>FIELD WEATHER</span></p>
                <h2 className="tv-weather-location-title">{weatherField?.field_name ?? "Sahiwal, Punjab"}</h2>
                <p className="tv-weather-location">
                  {weatherField
                    ? "Forecast for your selected field"
                    : "Default weather location"}
                </p>
              </div>
              <div className="tv-weather-location-control">
                <label htmlFor="dashboard-weather-field">LOCATION</label>
                <select
                  id="dashboard-weather-field"
                  value={weatherField?.id ?? ""}
                  onChange={(event) => setSelectedFieldId(event.target.value)}
                >
                  {!mappedFields.length && (
                    <option value="">Sahiwal, Punjab</option>
                  )}
                  {mappedFields.map((field) => (
                    <option key={field.id} value={field.id}>
                      {field.field_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {weather.isLoading ? (
              <div className="tv-weather-loading">Loading local weather...</div>
            ) : weather.error || !weather.data ? (
              <div className="tv-weather-error">
                <strong>Weather is temporarily unavailable.</strong>
                <button
                  type="button"
                  onClick={() => void weather.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div className="tv-weather-current">
                  <div>
                    <div className="tv-weather-current-illustration" aria-hidden="true"><img src="/images/Field%20weather%20icon/weather-partly-cloudy-bright.png" alt="" /></div>
                    <p className="tv-weather-kicker">CURRENT TEMPERATURE</p>
                    <div className="tv-weather-temperature">
                      {num(current?.temperature_c)}
                      <span>°C</span>
                    </div>
                    <p className="tv-weather-current-caption">
                      Current field conditions
                    </p>
                  </div>

                </div>

                <div className="tv-weather-metrics">
                  <div className="tv-weather-metric-card">
                    <span className="tv-weather-metric-icon" aria-hidden="true"><img src="/images/Field%20weather%20icon/weather-humidity.png" alt="" /></span>
                    <span>Humidity</span>
                    <strong>{num(current?.humidity_pct, 0)}%</strong>
                  </div>
                  <div className="tv-weather-metric-card">
                    <span className="tv-weather-metric-icon" aria-hidden="true"><img src="/images/Field%20weather%20icon/weather-wind.png" alt="" /></span>
                    <span>Wind speed</span>
                    <strong>{num(current?.wind_kmh, 0)} <small>km/h</small></strong>
                  </div>
                  <div className="tv-weather-metric-card">
                    <span className="tv-weather-metric-icon" aria-hidden="true"><img src="/images/Field%20weather%20icon/weather-rain.png" alt="" /></span>
                    <span>Rain right now</span>
                    <strong>{num(current?.precipitation_mm)} <small>mm</small></strong>
                  </div>
                </div>
              </>
            )}
          </div>

          {weather.data && !weather.error && (
            <>
              <div className="tv-weather-forecast-heading">
                <div>
                  <p className="tv-dashboard-eyebrow">UPCOMING CONDITIONS</p>
                  <h3>7-day forecast</h3>
                </div>
                <Link to="/app/weather" className="tv-dashboard-text-link">
                  Full weather report â†’
                </Link>
              </div>

              <div className="tv-weather-forecast-grid">
                {forecast.map((day, index) => (
                  <div className={`tv-weather-day ${index === 0 ? "is-today" : ""}`} key={day.date}>
                    <span className="tv-weather-day-name">
                      {index === 0 ? "Today" : forecastDay(day.date)}
                    </span>
                    <span className="tv-weather-day-symbol">
                      {day.rain_mm > 0 ? <img src="/images/Field%20weather%20icon/weather-rain-cloud.png" alt="" /> : <img src="/images/Field%20weather%20icon/weather-sunny.png" alt="" />}
                    </span>
                    <strong>{num(day.t_max, 0)}°</strong>
                    <span className="tv-weather-day-low">{num(day.t_min, 0)}°</span>
                    <span className="tv-weather-rain">
                      {day.rain_prob_pct == null ? "â€”" : `${day.rain_prob_pct}%`}
                      <small> rain</small>
                    </span>
                    <span className="tv-weather-rain-mm">
                      {num(day.rain_mm)} mm
                    </span>
                  </div>
                ))}
              </div>

              {weather.data.advisories.length > 0 && (
                <div className="tv-weather-advisories">
                  <div>
                    <p className="tv-dashboard-eyebrow">FIELD ALERTS</p>
                    <h3>Weather advisories</h3>
                  </div>
                  {weather.data.advisories.map((advisory) => (
                    <p key={advisory}>{advisory}</p>
                  ))}
                </div>
              )}

              <p className="tv-dashboard-weather-source">
                Source: {weather.data.source}
                {weather.data.stale ? " Â· Showing saved data" : ""}
              </p>
            </>
          )}
        </section>

        <section className="tv-dashboard-panel tv-dashboard-v2-panel tv-dashboard-trend-panel">
          <div className="tv-dashboard-panel-heading">
            <div>
              <p className="tv-dashboard-eyebrow">HISTORICAL RECORDS</p>
              <h2>Prediction activity</h2>
            </div>
            <div className="tv-dashboard-range-control" aria-label="Trend period">
              {[7, 30, 90].map((range) => (
                <button
                  type="button"
                  key={range}
                  className={days === range ? "active" : ""}
                  aria-pressed={days === range}
                  onClick={() => setDays(range)}
                >
                  {range}D
                </button>
              ))}
            </div>
          </div>

          {!trends.isLoading && !trends.error && trendRows.some((item) => item.total > 0) && (
            <div className="tv-trend-summary">
              <div className="crop">
                <span><img src="/images/ICON/crop-sprout-3d.png" alt="" /> Crop predictions</span>
                <strong>{trendRows.reduce((sum, item) => sum + item.crop, 0)}</strong>
              </div>
              <div className="disease">
                <span><img src="/images/ICON/disease-leaf-3d.png" alt="" /> Disease checks</span>
                <strong>{trendRows.reduce((sum, item) => sum + item.disease, 0)}</strong>
              </div>
              <div className="yield">
                <span><img src="/images/ICON/yield-harvest-3d.png" alt="" /> Yield predictions</span>
                <strong>{trendRows.reduce((sum, item) => sum + item.yield, 0)}</strong>
              </div>
            </div>
          )}
          {trends.isLoading ? (
            <div className="tv-dashboard-weather-loading">Loading activity...</div>
          ) : trends.error ? (
            <div className="tv-dashboard-empty">
              <p>Trend data could not be loaded.</p>
              <button
                type="button"
                className="tv-dashboard-text-link"
                onClick={() => void trends.refetch()}
              >
                Try again
              </button>
            </div>
          ) : trendRows.every((item) => item.total === 0) ? (
            <div className="tv-dashboard-chart-empty">
              <strong>No prediction activity in this period</strong>
              <p>Saved prediction records will appear here over time.</p>
            </div>
          ) : (
            <div
              className="tv-dashboard-trend-chart"
              role="img"
              aria-label={`Daily crop, disease and yield prediction counts over ${days} days`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendRows} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
  <defs>
    <linearGradient id="cropTrendFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#729b70" stopOpacity={0.28} />
      <stop offset="95%" stopColor="#729b70" stopOpacity={0.01} />
    </linearGradient>
    <linearGradient id="diseaseTrendFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#c58c62" stopOpacity={0.22} />
      <stop offset="95%" stopColor="#c58c62" stopOpacity={0.01} />
    </linearGradient>
    <linearGradient id="yieldTrendFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#b99a60" stopOpacity={0.2} />
      <stop offset="95%" stopColor="#b99a60" stopOpacity={0.01} />
    </linearGradient>
  </defs>
  <CartesianGrid strokeDasharray="3 5" stroke="#e5ebe3" vertical={false} />
  <XAxis
    dataKey="date"
    tickFormatter={(value: string) => value.slice(5)}
    minTickGap={24}
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#788078", fontSize: 11 }}
  />
  <YAxis
    allowDecimals={false}
    axisLine={false}
    tickLine={false}
    tick={{ fill: "#788078", fontSize: 11 }}
  />
  <Tooltip
    labelFormatter={(value) => new Date(`${value}T00:00:00`).toLocaleDateString()}
    contentStyle={{ border: "1px solid #dfe8df", borderRadius: 10, fontSize: 12 }}
  />
  <Area type="monotone" dataKey="crop" name="Crop" stroke="#729b70" fill="url(#cropTrendFill)" strokeWidth={2} />
  <Area type="monotone" dataKey="disease" name="Disease" stroke="#c58c62" fill="url(#diseaseTrendFill)" strokeWidth={2} />
  <Area type="monotone" dataKey="yield" name="Yield" stroke="#b99a60" fill="url(#yieldTrendFill)" strokeWidth={2} />
</AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="tv-dashboard-trend-legend">
            <span className="trend-crop"><i><img src="/images/ICON/crop-sprout-3d.png" alt="" /></i>Crop</span>
            <span className="trend-disease"><i><img src="/images/ICON/disease-leaf-3d.png" alt="" /></i>Disease</span>
            <span className="trend-yield"><i><img src="/images/ICON/yield-harvest-3d.png" alt="" /></i>Yield</span>
          </div>
        </section>
      </div>
    </div>
  );
}
































