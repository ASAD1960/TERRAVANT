import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Banner, PageHeader, SelectField, Spinner } from "../../components/common/ui";
import { useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { WeatherForecast } from "../../types";
import { num } from "../../utils/format";

export default function Weather() {
  const fields = useFields();
  const [fieldId, setFieldId] = useState("");
  const qs = fieldId ? `?field_id=${fieldId}` : "";
  const { data, isLoading, error } = useQuery({ queryKey: ["weather", fieldId], queryFn: () => api<WeatherForecast>(`/weather/forecast${qs}`), retry: false });
  return (
    <>
      <PageHeader title="Weather" subtitle={fieldId ? "Forecast for the selected field." : "Forecast for Sahiwal, Punjab. Select a field with coordinates for more precise local weather."} />
      <div className="mb-8 max-w-xs"><SelectField label="Location" value={fieldId} onChange={(e) => setFieldId(e.target.value)} options={[{ value: "", label: "Sahiwal, Punjab (default)" }, ...(fields.data ?? []).filter((f) => f.latitude != null && f.longitude != null).map((f) => ({ value: f.id, label: f.field_name }))]} /></div>
      {isLoading ? <Spinner /> : error ? <Banner kind="warn">{(error as Error).message} The rest of TERRAVANT keeps working.</Banner> : data && (
        <>
          {data.stale && <div className="mb-4"><Banner kind="warn">Showing saved data &mdash; the weather service could not be reached.</Banner></div>}
          <dl className="grid grid-cols-2 gap-6 border-y border-forest/15 py-6 sm:grid-cols-4">
            {[["Now", `${num(data.current.temperature_c)} \u00B0C`], ["Humidity", `${num(data.current.humidity_pct, 0)} %`], ["Wind", `${num(data.current.wind_kmh, 0)} km/h`], ["Rain now", `${num(data.current.precipitation_mm)} mm`]].map(([k, v]) => (
              <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="text-2xl font-extrabold tabular-nums text-forest">{v}</dd></div>))}
          </dl>
          {data.advisories.length > 0 && <div className="mt-6 space-y-2">{data.advisories.map((a) => <Banner key={a} kind="warn">{a}</Banner>)}</div>}
          <div className="mt-8 h-80 rounded-2xl border border-forest/10 bg-white p-4 sm:p-5" role="img" aria-label="Seven-day forecast of maximum and minimum temperature and rainfall">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.forecast} margin={{ top: 12, right: 8, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="4 5" stroke="#dfe8df" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tickLine={false} axisLine={false} tick={{ fill: "#788078", fontSize: 12 }} />
                <YAxis yAxisId="t" width={38} unit="°" tickLine={false} axisLine={false} tick={{ fill: "#788078", fontSize: 12 }} />
                <YAxis yAxisId="r" orientation="right" width={42} unit="mm" tickLine={false} axisLine={false} tick={{ fill: "#568caa", fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #dfe8df", boxShadow: "0 8px 24px rgba(22,59,44,0.10)", fontSize: 13 }} labelStyle={{ color: "#28343a", fontWeight: 700 }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                <Bar yAxisId="r" dataKey="rain_mm" name="Rainfall" fill="#568caa" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Line yAxisId="t" dataKey="t_max" name="High temperature" stroke="#d18a55" strokeWidth={2.5} dot={{ r: 3, fill: "#d18a55", strokeWidth: 0 }} activeDot={{ r: 5 }} />
                <Line yAxisId="t" dataKey="t_min" name="Low temperature" stroke="#6b9b59" strokeWidth={2.5} dot={{ r: 3, fill: "#6b9b59", strokeWidth: 0 }} activeDot={{ r: 5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 text-xs text-muted">Source: {data.source}</p>
        </>
      )}
    </>
  );
}
