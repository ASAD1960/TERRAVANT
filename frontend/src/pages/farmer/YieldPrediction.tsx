import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { z } from "zod";
import { Banner, Limitations, SelectField, TextField } from "../../components/common/ui";
import { useCrops, useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { YieldResult } from "../../types";
import { titleCase } from "../../utils/format";
import { yieldSchema } from "../../utils/schemas";

type Form = z.input<typeof yieldSchema> & { field_id?: string };

export default function YieldPrediction() {
  const qc = useQueryClient();
  const crops = useCrops();
  const fields = useFields();
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(yieldSchema), defaultValues: { irrigated: true, soil_ph: 7.5 } });
  const m = useMutation({ mutationFn: (v: Form) => api<YieldResult>("/predictions/yield", { json: { ...v, field_id: v.field_id || null } }), onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard"] }) });
  const r = m.data;
  const err = (k: keyof Form) => errors[k]?.message as string | undefined;
  const chartData = r ? [
    { name: "Lower estimate", value: r.yield_low, color: "#d18a55" },
    { name: "Expected yield", value: r.yield_per_ha, color: "#397653" },
    { name: "Upper estimate", value: r.yield_high, color: "#568caa" },
  ] : [];

  return (
    <div className="tv-yield-workspace">
      <header className="tv-yield-page-header">
        <h1>Yield prediction</h1>
        <p>Estimate crop production from your field conditions.</p>
      </header>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} aria-busy={m.isPending} className="tv-yield-form grid gap-5 sm:grid-cols-2 lg:grid-cols-3" noValidate>
        <SelectField label="Crop" {...register("crop_name")} error={err("crop_name")} options={[{ value: "", label: "Choose a crop" }, ...(crops.data ?? []).map((c) => ({ value: c.crop_name, label: titleCase(c.crop_name) }))]} />
        <TextField label="Area (hectares)" type="number" step="any" {...register("area_ha")} error={err("area_ha")} />
        <TextField label="Season rainfall (mm)" type="number" step="any" {...register("rainfall")} error={err("rainfall")} />
        <TextField label="Mean temperature (°C)" type="number" step="any" {...register("temperature")} error={err("temperature")} />
        <TextField label="Fertilizer applied (kg/ha)" type="number" step="any" {...register("fertilizer_kg_ha")} error={err("fertilizer_kg_ha")} />
        <TextField label="Soil pH" type="number" step="any" {...register("soil_ph")} error={err("soil_ph")} />
        <SelectField label="Link to field (optional)" {...register("field_id")} options={[{ value: "", label: "None" }, ...(fields.data ?? []).map((f) => ({ value: f.id, label: f.field_name }))]} />
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-forest" {...register("irrigated")} /> Irrigated</label>
        <div className="flex items-end"><button type="submit" className="btn w-full" disabled={m.isPending}>{m.isPending ? "Estimating..." : "Estimate yield"}</button></div>
      </form>

      <div className="tv-yield-results mt-10" aria-live="polite">
        {m.error && <Banner kind={(m.error as { status?: number }).status === 503 ? "warn" : "error"}><p>{(m.error as Error).message}</p><button type="button" className="btn-quiet mt-3" disabled={m.isPending} onClick={() => { const retry = handleSubmit((v) => m.mutate(v)); void retry(); }}>Try again</button></Banner>}

        {r && (
          <section className="tv-yield-result section-rule">
            <div className="tv-prediction-hero">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-muted">{titleCase(r.crop_name)} · predicted yield</p>
                <h2 className="mt-2 text-3xl font-extrabold text-forest sm:text-4xl">{r.yield_per_ha.toFixed(2)} <span className="text-lg">{r.yield_unit}/ha</span></h2>
                <p className="mt-2 text-sm text-muted">{r.interval_note}</p>
              </div>
              <div className="tv-prediction-score">
                <span className="text-3xl font-extrabold tabular-nums text-forest">{r.total_production.toFixed(2)} t</span>
                <span className="text-xs font-semibold text-muted">TOTAL PRODUCTION</span>
              </div>
            </div>

            <div className="tv-yield-metrics mt-6 grid gap-3 sm:grid-cols-3">
              <div><span>Lower estimate</span><strong>{r.yield_low.toFixed(2)} {r.yield_unit}/ha</strong></div>
              <div><span>Expected yield</span><strong>{r.yield_per_ha.toFixed(2)} {r.yield_unit}/ha</strong></div>
              <div><span>Upper estimate</span><strong>{r.yield_high.toFixed(2)} {r.yield_unit}/ha</strong></div>
            </div>

            <section className="tv-chart-panel mt-6">
              <div className="tv-chart-heading">
                <div>
                  <h3>Yield estimate range</h3>
                  <p>Hover over each bar to inspect the returned estimate.</p>
                </div>
                <span className="tv-chart-tag">MODEL OUTPUT</span>
              </div>
              <div className="tv-interactive-chart tv-chart-medium">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 20, left: 8, bottom: 8 }}>
                    <CartesianGrid stroke="#e6eee7" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "#536357", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis width={58} tick={{ fill: "#788078", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [`${Number(v).toFixed(2)} ${r.yield_unit}/ha`, "Yield estimate"]} contentStyle={{ borderRadius: 12, border: "1px solid #dfe8df", boxShadow: "0 8px 24px rgba(22,59,44,0.12)", fontSize: 13 }} />
                    <ReferenceLine y={r.yield_per_ha} stroke="#397653" strokeDasharray="5 4" />
                    <Bar dataKey="value" name="Yield" radius={[8, 8, 0, 0]} maxBarSize={76} isAnimationActive animationDuration={1300}>
                      {chartData.map((item) => <Cell key={item.name} fill={item.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <div className="tv-explanation-panel mt-6">
              <h3>Understanding your yield estimate</h3>
              <p>The expected yield is the model's estimated production per hectare. The lower and upper values show the returned estimate range, not guaranteed minimum and maximum harvests. Total production is the model's area-based estimate. Actual results can differ with weather, pests, irrigation, soil conditions and farm management.</p>
            </div>
            <Limitations items={r.limitations} source={r.data_source} version={r.model_version} />
          </section>
        )}
      </div>
    </div>
  );
}


