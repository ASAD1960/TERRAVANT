import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Banner, PageHeader, SelectField, TextField } from "../../components/common/ui";
import { useCrops, useFields } from "../../hooks/queries";
import { api } from "../../services/api";
import type { FertilizerResult } from "../../types";
import { titleCase } from "../../utils/format";
import { fertilizerSchema } from "../../utils/schemas";

type Form = z.input<typeof fertilizerSchema>;
const SOURCE_LABEL: Record<string, string> = { manual: "Manually entered", saved_soil_record: "Saved soil report", missing: "Not provided" };

export default function Fertilizer() {
  const crops = useCrops();
  const fields = useFields();
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({ resolver: zodResolver(fertilizerSchema) });
  const m = useMutation({ mutationFn: (v: Form) => api<FertilizerResult>("/recommendations/fertilizer", { json: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === "" ? null : x])) }) });
  const r = m.data;
  const err = (k: keyof Form) => errors[k]?.message as string | undefined;
  return (
    <>
      <PageHeader title="Fertilizer guidance" subtitle="Evidence-aware soil measurements and crop-specific management context. No unsupported deficiency labels or fertilizer rates." />
      <form onSubmit={handleSubmit((v) => m.mutate(v))} aria-busy={m.isPending} className="tv-fertilizer-form grid gap-5 sm:grid-cols-2 lg:grid-cols-3" noValidate>
        <SelectField
          label="Field (optional)"
          {...register("field_id")}
          options={[
            { value: "", label: "No field selected" },
            ...(fields.data ?? []).map((f) => ({
              value: f.id,
              label: f.field_name,
            })),
          ]}
        />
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
        <SelectField
          label="Growth stage (optional)"
          {...register("growth_stage")}
          options={[
            { value: "", label: "Choose growth stage" },
            { value: "sowing", label: "Sowing" },
            { value: "vegetative", label: "Vegetative" },
            { value: "flowering", label: "Flowering" },
            { value: "fruiting", label: "Fruiting" },
            { value: "maturity", label: "Maturity" },
            { value: "harvest", label: "Harvest" },
          ]}
/>
        <div className="sm:col-span-2 lg:col-span-3"><button type="submit" className="btn" disabled={m.isPending}>{m.isPending ? "Checkingâ€¦" : "Get guidance"}</button></div>
      </form>
      <div className="tv-fertilizer-results mt-10" aria-live="polite">
        {m.error && <Banner kind="error">{(m.error as Error).message}</Banner>}
        {r && (
          <section className="tv-fertilizer-result section-rule space-y-6">
            {r.needs_lab_test && <Banner kind="warn"><strong>Get a laboratory soil test before acting.</strong><ul className="mt-1 list-disc pl-5">{r.lab_test_reasons.map((x) => <li key={x}>{x}</li>)}</ul></Banner>}
            {Object.keys(r.nutrient_status).length > 0 && (
              <dl className="tv-nutrient-grid grid grid-cols-3 gap-4">
                {Object.entries(r.nutrient_status).map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-muted">{titleCase(k)}</dt>
                    <dd className="mt-1 text-2xl font-extrabold tabular-nums">{v.value} <span className="text-xs font-normal text-muted">{v.unit}</span></dd>
                    <dd className="mt-1 text-xs text-muted">{v.method || "Test method not recorded"}</dd>
                    <dd className="mt-1 text-xs text-muted">Not interpreted ? laboratory calibration required</dd>
                    <dd className="mt-1 text-xs text-muted">{SOURCE_LABEL[r.soil_context.measurement_sources[k]] ?? "Unknown source"}</dd>
                  </div>
                ))}
              </dl>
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
                  <dd>
                    {r.soil_context.electrical_conductivity
                      ? `${r.soil_context.electrical_conductivity.value} ${r.soil_context.electrical_conductivity.unit || "unit not recorded"}`
                      : "Not recorded"}
                  </dd>
                  {r.soil_context.electrical_conductivity?.method && (
                    <dd className="text-xs text-muted">
                      Method: {r.soil_context.electrical_conductivity.method}
                    </dd>
                  )}
                </div>
              </dl>
              {!r.soil_context.laboratory && <p className="mt-3 text-xs text-muted">No laboratory provenance was supplied with this request. Verify the original report before relying on its measurements.</p>}
            </section>
            {r.ph_status && <p className="text-sm"><strong>Soil pH: {r.ph_status.value}</strong> ? {r.ph_status.note}</p>}
            <div><h2 className="font-bold">Guidance for {titleCase(r.crop_name)}</h2><ul className="mt-2 list-disc space-y-2 pl-5 text-sm">{r.guidance.map((g) => <li key={g}>{g}</li>)}</ul></div>
            <p className="border-t border-forest/15 pt-4 text-xs text-muted">{r.disclaimer} Rules v{r.ruleset_version}.</p>
          </section>
        )}
      </div>
    </>
  );
}


