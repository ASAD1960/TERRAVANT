import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Banner, SelectField, Spinner } from "../../components/common/ui";
import { useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { WeatherForecast } from "../../types";
import { num } from "../../utils/format";

export default function Weather() {
  const fields = useFields();
  const [fieldId, setFieldId] = useState("");
  const qs = fieldId ? `?field_id=${fieldId}` : "";
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["weather", fieldId],
    queryFn: () => api<WeatherForecast>(`/weather/forecast${qs}`),
    retry: false,
  });

  const locationName = fieldId
    ? fields.data?.find((f) => f.id === fieldId)?.field_name ?? "Selected field"
    : "Sahiwal, Punjab";

  return (
    <main className="tv-weather-workspace">
      <header className="tv-weather-page-header">
        <div>
          <p className="tv-weather-page-kicker">FIELD CONDITIONS</p>
          <h1>Weather intelligence</h1>
          <p>Local conditions and forecast insights for better farm decisions.</p>
        </div>
        <div className="tv-weather-page-location">
          <span>MONITORING LOCATION</span>
          <strong>{locationName}</strong>
        </div>
      </header>

      <section className="tv-weather-location-bar">
        <div>
          <span>Forecast location</span>
          <p>Choose a registered field for more precise local weather.</p>
        </div>
        <SelectField
          label="Location"
          value={fieldId}
          onChange={(e) => setFieldId(e.target.value)}
          options={[
            { value: "", label: "Sahiwal, Punjab (default)" },
            ...(fields.data ?? [])
              .filter((f) => f.latitude != null && f.longitude != null)
              .map((f) => ({ value: f.id, label: f.field_name })),
          ]}
        />
      </section>

      {isLoading ? (
        <div className="tv-weather-state"><Spinner /></div>
      ) : error ? (
        <div className="tv-weather-state">
          <Banner kind="warn">
            <p>{(error as Error).message} The rest of TERRAVANT keeps working.</p>
            <button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>
              Try again
            </button>
          </Banner>
        </div>
      ) : data && (
        <>
          {data.stale && (
            <div className="tv-weather-stale">
              <Banner kind="warn">Showing saved data — the weather service could not be reached.</Banner>
            </div>
          )}

          <section className="tv-weather-hero tv-weather-page-hero">
            <div className="tv-weather-hero-top">
              <div>
                <span className="tv-weather-kicker">CURRENT CONDITIONS</span>
                <h2>{locationName}</h2>
                <p className="tv-weather-location">Punjab, Pakistan</p>
              </div>
              <span className="tv-weather-current-side">
                <span className="tv-weather-live-dot" />
                {data.stale ? "Saved forecast" : "Latest available"}
              </span>
            </div>

            <div className="tv-weather-current">
              <div>
                <span className="tv-weather-kicker">TEMPERATURE NOW</span>
                <div className="tv-weather-temperature">
                  {num(data.current.temperature_c)}<span>°C</span>
                </div>
                <p className="tv-weather-current-caption">Current recorded temperature</p>
              </div>
              <div className="tv-weather-hero-mark" aria-hidden="true">☀</div>
            </div>

            <div className="tv-weather-metrics tv-weather-page-metrics">
              <div className="tv-weather-metric-card">
                <span className="tv-weather-metric-icon">💧</span>
                <span>Humidity</span>
                <strong>{num(data.current.humidity_pct, 0)}<small> %</small></strong>
              </div>
              <div className="tv-weather-metric-card">
                <span className="tv-weather-metric-icon">🌬</span>
                <span>Wind speed</span>
                <strong>{num(data.current.wind_kmh, 0)}<small> km/h</small></strong>
              </div>
              <div className="tv-weather-metric-card">
                <span className="tv-weather-metric-icon">🌧</span>
                <span>Rainfall now</span>
                <strong>{num(data.current.precipitation_mm)}<small> mm</small></strong>
              </div>
            </div>
          </section>

          {data.advisories.length > 0 && (
            <section className="tv-weather-advisory-section">
              <div className="tv-weather-section-heading">
                <div>
                  <span>FIELD ALERTS</span>
                  <h2>Weather advisories</h2>
                </div>
                <span className="tv-weather-alert-count">{data.advisories.length}</span>
              </div>
              <div className="tv-weather-advisories">
                {data.advisories.map((a) => (
                  <Banner key={a} kind="warn">{a}</Banner>
                ))}
              </div>
            </section>
          )}

          <section className="tv-weather-chart-section">
            <div className="tv-weather-section-heading">
              <div>
                <span>SEVEN-DAY OUTLOOK</span>
                <h2>Temperature & rainfall</h2>
                <p>Daily highs, lows and expected precipitation.</p>
              </div>
              <span className="tv-weather-chart-unit">°C / mm</span>
            </div>
            <div
              className="tv-weather-chart"
              role="img"
              aria-label="Seven-day forecast of maximum and minimum temperature and rainfall"
            >
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data.forecast} margin={{ top: 12, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="4 5" stroke="#e5e9df" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tickLine={false} axisLine={false} tick={{ fill: "#788078", fontSize: 12 }} />
                  <YAxis yAxisId="t" width={38} unit="°" tickLine={false} axisLine={false} tick={{ fill: "#788078", fontSize: 12 }} />
                  <YAxis yAxisId="r" orientation="right" width={42} unit="mm" tickLine={false} axisLine={false} tick={{ fill: "#568caa", fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #dfe8df", boxShadow: "0 8px 24px rgba(22,59,44,0.10)", fontSize: 13 }} labelStyle={{ color: "#28343a", fontWeight: 700 }} />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                  <Bar yAxisId="r" dataKey="rain_mm" name="Rainfall" fill="#789f9b" radius={[5, 5, 0, 0]} maxBarSize={28} />
                  <Line yAxisId="t" dataKey="t_max" name="High temperature" stroke="#bd8c4c" strokeWidth={2.5} dot={{ r: 3, fill: "#bd8c4c", strokeWidth: 0 }} activeDot={{ r: 5 }} />
                  <Line yAxisId="t" dataKey="t_min" name="Low temperature" stroke="#638b69" strokeWidth={2.5} dot={{ r: 3, fill: "#638b69", strokeWidth: 0 }} activeDot={{ r: 5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <p className="tv-weather-source">Weather data source: {data.source}</p>
          </section>
        </>
      )}
    </main>
  );
}
