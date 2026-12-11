import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { z } from "zod";
import { Banner, Limitations, SelectField, TextField } from "../../components/common/ui";
import { useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { CropResult } from "../../types";
import { titleCase } from "../../utils/format";
import { cropSchema } from "../../utils/schemas";

type Form = z.input<typeof cropSchema> & { field_id?: string };

const FIELDS: { k: keyof z.input<typeof cropSchema>; label: string; hint: string }[] = [
  { k: "nitrogen", label: "Nitrogen (N)", hint: "0-300" },
  { k: "phosphorus", label: "Phosphorus (P)", hint: "0-300" },
  { k: "potassium", label: "Potassium (K)", hint: "0-300" },
  { k: "temperature", label: "Temperature (°C)", hint: "Seasonal mean" },
  { k: "humidity", label: "Humidity (%)", hint: "0-100" },
  { k: "ph", label: "Soil pH", hint: "3-11" },
  { k: "rainfall", label: "Rainfall (mm)", hint: "Seasonal total" },
];

const CROP_COLORS = ["#397653", "#568caa", "#d18a55", "#829b55", "#8b79b5", "#c47b86"];

export default function CropRecommendation() {
  const qc = useQueryClient();
  const fields = useFields();
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(cropSchema) });

  const m = useMutation({
    mutationFn: (v: Form) => api<CropResult>("/predictions/crop", { json: { ...v, field_id: v.field_id || null } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["dashboard"] }); },
  });

  const r = m.data;

  return (
    <div className="tv-crop-workspace">
      <header className="tv-crop-page-header">
        <h1>Crop recommendation</h1>
        <p>Enter soil and climate readings to discover which crops best match your field conditions.</p>
      </header>

      <form onSubmit={handleSubmit((v) => m.mutate(v))} aria-busy={m.isPending} className="tv-crop-form grid gap-5 sm:grid-cols-2 lg:grid-cols-3" noValidate>
        {FIELDS.map((f) => <TextField key={f.k} label={f.label} hint={f.hint} type="number" step="any" {...register(f.k)} error={errors[f.k]?.message as string | undefined} />)}
        <SelectField label="Link to field (optional)" {...register("field_id")} options={[{ value: "", label: "None" }, ...(fields.data ?? []).map((f) => ({ value: f.id, label: f.field_name }))]} />
        <div className="flex items-end">
          <button type="submit" className="btn tv-crop-submit w-full" disabled={m.isPending}>{m.isPending ? "Analysing..." : "Get recommendation"}</button>
        </div>
      </form>

      <div className="mt-10" aria-live="polite">
        {m.error && (
          <Banner kind={(m.error as { status?: number }).status === 503 ? "warn" : "error"}>
            <p>{(m.error as Error).message}</p>
            <button type="button" className="btn-quiet mt-3" onClick={() => { const retry = handleSubmit((v) => m.mutate(v)); void retry(); }}>Try again</button>
          </Banner>
        )}

        {r && (
          <section className="tv-crop-result section-rule">
            <div className="tv-prediction-hero">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-muted">Best model match</p>
                <h2 className="mt-2 text-3xl font-extrabold text-forest sm:text-4xl">{titleCase(r.predicted_crop)}</h2>
                <p className="mt-2 text-sm text-muted">The closest match based on the supplied soil and climate readings.</p>
              </div>
              <div className="tv-prediction-score">
                <span className="text-3xl font-extrabold tabular-nums text-forest">{(r.confidence * 100).toFixed(1)}%</span>
                <span className="text-xs font-semibold text-muted">MODEL CONFIDENCE</span>
              </div>
            </div>

            <div className="tv-prediction-grid mt-7">
              <section className="tv-chart-panel">
                <div className="tv-chart-heading">
                  <div>
                    <h3>Crop suitability comparison</h3>
                    <p>Explore the model scores. Hover over a bar for its exact value.</p>
                  </div>
                  <span className="tv-chart-tag">LIVE DATA</span>
                </div>

                {r.alternatives.length > 0 ? (
                  <div className="tv-interactive-chart tv-chart-tall">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={r.alternatives} layout="vertical" margin={{ top: 8, right: 22, left: 8, bottom: 8 }}>
                        <CartesianGrid stroke="#e6eee7" strokeDasharray="4 5" horizontal={false} />
                        <XAxis type="number" domain={[0, 1]} tickFormatter={(v: number) => `${Math.round(v * 100)}%`} tick={{ fill: "#788078", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="label" width={94} tickFormatter={(v: string) => titleCase(v)} tick={{ fill: "#35483a", fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                        <Tooltip cursor={{ fill: "rgba(73,112,83,0.07)" }} formatter={(v) => [`${(Number(v) * 100).toFixed(1)}%`, "Model score"]} labelFormatter={(v) => titleCase(String(v))} contentStyle={{ borderRadius: 12, border: "1px solid #dfe8df", boxShadow: "0 8px 24px rgba(22,59,44,0.12)", fontSize: 13 }} />
                        <Bar dataKey="probability" name="Model score" radius={[0, 7, 7, 0]} maxBarSize={34} isAnimationActive animationDuration={1200} animationEasing="ease-out">
                          {r.alternatives.map((a, i) => <Cell key={a.label} fill={CROP_COLORS[i % CROP_COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : <p className="py-10 text-center text-sm text-muted">No alternative crop scores were returned.</p>}
              </section>

              <section className="tv-chart-panel">
                <div className="tv-chart-heading">
                  <div>
                    <h3>What influenced the prediction?</h3>
                    <p>Model-reported feature importance and the submitted input values.</p>
                  </div>
                </div>
                <div className="mt-3 divide-y divide-forest/10">
                  {r.explanation.top_factors.map((f, i) => (
                    <div key={f.feature} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-forest">{i + 1}. {titleCase(f.feature)}</p>
                        <p className="mt-1 text-xs text-muted">Input value: {f.value}</p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-soft px-3 py-2 text-sm font-bold tabular-nums text-forest">{f.importance.toFixed(3)}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="tv-explanation-panel mt-6">
              <h3>Understanding your crop results</h3>
              <p>The chart compares the scores returned for the alternative crops. A higher score means a closer match according to this model and the values you entered. The feature list shows which input characteristics the model considered most influential. Model confidence is not a guarantee of field performance, crop suitability under every local condition, or harvest success.</p>
            </div>

            <Limitations items={r.limitations} source={r.data_source} version={r.model_version} />
          </section>
        )}
      </div>
    </div>
  );
}


