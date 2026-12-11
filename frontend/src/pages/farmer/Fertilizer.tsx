import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Bar, BarChart, CartesianGrid, ReferenceArea, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import type { z } from "zod";
import { Banner, SelectField, TextField } from "../../components/common/ui";
import { useCrops, useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { FertilizerResult } from "../../types";
import { titleCase } from "../../utils/format";
import { fertilizerSchema } from "../../utils/schemas";

type Form = z.input<typeof fertilizerSchema>;
const SOURCE_LABEL: Record<string, string> = { manual: "Manually entered", saved_soil_record: "Saved soil report", missing: "Not provided" };
const NUTRIENT_COLORS: Record<string, string> = { nitrogen: "#568caa", phosphorus: "#829b55", potassium: "#d18a55" };

export default function Fertilizer() {
  const crops = useCrops();
  const fields = useFields();
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(fertilizerSchema) });
  const m = useMutation({ mutationFn: (v: Form) => api<FertilizerResult>("/recommendations/fertilizer", { json: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === "" ? null : x])) }) });
  const r = m.data;
  const err = (k: keyof Form) => errors[k]?.message as string | undefined;

  return (
    <div className="tv-fertilizer-workspace">
      <header className="tv-fertilizer-page-header">
        <h1>Fertilizer guidance</h1>
        <p>Evidence-aware soil measurements and crop-specific management context. No unsupported deficiency labels or fertilizer rates.</p>
      </header>

      <form onSubmit={handleSubmit((v) => m.mutate(v))} aria-busy={m.isPending} className="tv-fertilizer-form grid gap-5 sm:grid-cols-2 lg:grid-cols-3" noValidate>
        <SelectField label="Field (optional)" {...register("field_id")} options={[{ value: "", label: "No field selected" }, ...(fields.data ?? []).map((f) => ({ value: f.id, label: f.field_name }))]} />
        <SelectField label="Crop" {...register("crop_name")} error={err("crop_name")} options={[{ value: "", label: "Choose a crop" }, ...(crops.data ?? []).map((c) => ({ value: c.crop_name, label: titleCase(c.crop_name) }))]} />
        <TextField label="Nitrogen" hint="Leave blank if not tested" type="number" step="any" {...register("nitrogen")} error={err("nitrogen")} />
        <TextField label="Phosphorus" type="number" step="any" {...register("phosphorus")} error={err("phosphorus")} />
        <TextField label="Potassium" type="number" step="any" {...register("potassium")} error={err("potassium")} />
        <TextField label="Nitrogen unit" placeholder="As shown on report" {...register("nitrogen_unit")} />
        <TextField label="Nitrogen test method" placeholder="e.g. laboratory method" {...register("nitrogen_method")} />
        <TextField label="Phosphorus unit" placeholder="As shown on report" {...register("phosphorus_unit")} />
        <TextField label="Phosphorus test method" placeholder="e.g. laboratory method" {...register("phosphorus_method")} />
        <TextField label="Potassium unit" placeholder="As shown on report" {...register("potassium_unit")} />
        <TextField label="Potassium test method" placeholder="e.g. laboratory method" {...register("potassium_method")} />
        <TextField label="Soil pH" type="number" step="any" {...register("ph")} error={err("ph")} />
        <SelectField label="Growth stage (optional)" {...register("growth_stage")} options={[
          { value: "", label: "Choose growth stage" },
          { value: "sowing", label: "Sowing" },
          { value: "vegetative", label: "Vegetative" },
          { value: "flowering", label: "Flowering" },
          { value: "fruiting", label: "Fruiting" },
          { value: "maturity", label: "Maturity" },
          { value: "harvest", label: "Harvest" },
        ]} />
        <div className="sm:col-span-2 lg:col-span-3"><button type="submit" className="btn" disabled={m.isPending}>{m.isPending ? "Checking..." : "Get guidance"}</button></div>
      </form>

      <div className="tv-fertilizer-results mt-10" aria-live="polite">
        {m.error && <Banner kind="error"><p>{(m.error as Error).message}</p><button type="button" className="btn-quiet mt-3" disabled={m.isPending} onClick={() => { const retry = handleSubmit((v) => m.mutate(v)); void retry(); }}>Try again</button></Banner>}

        {r && (
          <section className="tv-fertilizer-result section-rule space-y-6">
            {r.needs_lab_test && <Banner kind="warn"><strong>Get a laboratory soil test before acting.</strong><ul className="mt-1 list-disc pl-5">{r.lab_test_reasons.map((x) => <li key={x}>{x}</li>)}</ul></Banner>}

            <section className="tv-chart-panel">
              <div className="tv-chart-heading">
                <div>
                  <h3>Soil nutrient measurements</h3>
                  <p>Each nutrient is displayed independently using its reported unit. Hover over a bar for its exact measurement.</p>
                </div>
                <span className="tv-chart-tag">SOIL DATA</span>
              </div>

              {Object.keys(r.nutrient_status).length > 0 ? (
                <div className="tv-nutrient-chart-grid mt-4">
                  {Object.entries(r.nutrient_status).map(([key, nutrient]) => {
                    const upper = nutrient.reference_range?.[1];
                    const lower = nutrient.reference_range?.[0];
                    const max = Math.max(nutrient.value, upper ?? 0, 1) * 1.18;
                    return (
                      <article className="tv-nutrient-chart-card" key={key}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4>{titleCase(key)}</h4>
                            <p>{SOURCE_LABEL[r.soil_context.measurement_sources[key]] ?? "Unknown source"}</p>
                          </div>
                          <span className="tv-nutrient-value">{nutrient.value} <small>{nutrient.unit}</small></span>
                        </div>
                        <div className="tv-nutrient-chart">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[{ name: titleCase(key), value: nutrient.value }]} margin={{ top: 18, right: 8, left: 8, bottom: 4 }}>
                              <CartesianGrid stroke="#e6eee7" strokeDasharray="4 5" vertical={false} />
                              <XAxis type="number" domain={[0, max]} tick={{ fill: "#788078", fontSize: 10 }} axisLine={false} tickLine={false} />
                              {lower !== null && lower !== undefined && upper !== null && upper !== undefined && (
                                <ReferenceArea x1={lower} x2={upper} fill="#568caa" fillOpacity={0.13} />
                              )}
                              <Tooltip formatter={(v) => [`${Number(v)} ${nutrient.unit}`, "Measured value"]} contentStyle={{ borderRadius: 10, border: "1px solid #dfe8df", boxShadow: "0 8px 24px rgba(22,59,44,0.12)", fontSize: 12 }} />
                              <Bar dataKey="value" name={titleCase(key)} fill={NUTRIENT_COLORS[key.toLowerCase()] ?? "#568caa"} radius={[0, 7, 7, 0]} maxBarSize={30} isAnimationActive animationDuration={1100} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <p className="tv-nutrient-method">{nutrient.method || "Test method not recorded"}</p>
                        {nutrient.reference_range && <p className="tv-nutrient-method">Reference range supplied: {lower}–{upper} {nutrient.unit}</p>}
                        <p className="tv-nutrient-method">Status: {nutrient.status}</p>
                      </article>
                    );
                  })}
                </div>
              ) : <p className="py-8 text-center text-sm text-muted">No nutrient measurements were provided.</p>}
            </section>

            <div className="tv-explanation-panel">
              <h3>How to interpret these measurements</h3>
              <p>These charts show the nutrient values recorded in your request or saved soil report. They do not independently diagnose a deficiency or calculate fertilizer application rates. Nutrient interpretation depends on the laboratory method, extraction procedure, soil type and locally appropriate calibration. Confirm the original laboratory report before making fertilizer decisions.</p>
            </div>

            {r.ph_status && (
              <section className="tv-ph-panel">
                <div><span>Soil pH</span><strong>{r.ph_status.value}</strong></div>
                <p>{r.ph_status.note}</p>
              </section>
            )}

            <section className="tv-soil-provenance rounded-lg border border-forest/15 p-4">
              <h2 className="font-bold">Soil report provenance</h2>
              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-muted">Laboratory</dt><dd>{r.soil_context.laboratory || "Not specified"}</dd></div>
                <div><dt className="text-muted">Test method</dt><dd>{r.soil_context.test_method || "Not specified"}</dd></div>
                <div><dt className="text-muted">Report reference</dt><dd>{r.soil_context.report_reference || "Not specified"}</dd></div>
                <div><dt className="text-muted">Test date</dt><dd>{r.soil_context.tested_on || "Not specified"}</dd></div>
                <div>
                  <dt className="text-muted">Electrical conductivity</dt>
                  <dd>{r.soil_context.electrical_conductivity ? `${r.soil_context.electrical_conductivity.value} ${r.soil_context.electrical_conductivity.unit || "unit not recorded"}` : "Not recorded"}</dd>
                  {r.soil_context.electrical_conductivity?.method && <dd className="text-xs text-muted">Method: {r.soil_context.electrical_conductivity.method}</dd>}
                </div>
              </dl>
              {!r.soil_context.laboratory && <p className="mt-3 text-xs text-muted">No laboratory provenance was supplied with this request. Verify the original report before relying on its measurements.</p>}
            </section>

            <div>
              <h2 className="font-bold">Guidance for {titleCase(r.crop_name)}</h2>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{r.guidance.map((g) => <li key={g}>{g}</li>)}</ul>
            </div>

            <p className="border-t border-forest/15 pt-4 text-xs text-muted">{r.disclaimer} Rules v{r.ruleset_version}.</p>
          </section>
        )}
      </div>
    </div>
  );
}


