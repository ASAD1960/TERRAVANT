import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { z } from "zod";
import { Banner, Empty, Spinner, TextField } from "../../components/common/ui";
import { api } from "../../services/api";
import type { FarmDetail as FD } from "../../types";
import { dateShort, num } from "../../utils/format";
import { fieldSchema } from "../../utils/schemas";

type Form = z.input<typeof fieldSchema>;
interface Soil {
  id: string;
  nitrogen: number | null; phosphorus: number | null; potassium: number | null;
  ph: number | null; electrical_conductivity: number | null;
  nitrogen_unit: string | null; nitrogen_method: string | null;
  phosphorus_unit: string | null; phosphorus_method: string | null;
  potassium_unit: string | null; potassium_method: string | null;
  ec_unit: string | null; ec_method: string | null;
  recorded_at: string; laboratory: string | null; test_method: string | null;
  report_reference: string | null; tested_on: string | null;
}

function SoilPanel({ fieldId }: { fieldId: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["soil", fieldId], queryFn: () => api<Soil[]>(`/fields/${fieldId}/soil`) });

  const [vals, setVals] = useState({
    nitrogen: "", phosphorus: "", potassium: "", ph: "", electrical_conductivity: "",
  });
  const [meta, setMeta] = useState({
    laboratory: "", test_method: "", report_reference: "", tested_on: "",
    nitrogen_unit: "", nitrogen_method: "", phosphorus_unit: "", phosphorus_method: "",
    potassium_unit: "", potassium_method: "", ec_unit: "", ec_method: "",
  });

  const add = useMutation({
    mutationFn: () => api(`/fields/${fieldId}/soil`, {
      json: {
        ...Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, v === "" ? null : Number(v)])),
        ...Object.fromEntries(Object.entries(meta).map(([k, v]) => [k, v === "" ? null : v])),
      },
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["soil", fieldId] });
      setVals({ nitrogen: "", phosphorus: "", potassium: "", ph: "", electrical_conductivity: "" });
      setMeta({
        laboratory: "", test_method: "", report_reference: "", tested_on: "",
        nitrogen_unit: "", nitrogen_method: "", phosphorus_unit: "", phosphorus_method: "",
        potassium_unit: "", potassium_method: "", ec_unit: "", ec_method: "",
      });
    },
  });

  const nutrients = [
    { key: "nitrogen", label: "Nitrogen" },
    { key: "phosphorus", label: "Phosphorus" },
    { key: "potassium", label: "Potassium" },
  ] as const;

  return (
    <div className="tv-soil-panel mt-4">
      <p className="text-sm font-semibold">Soil tests</p>
      {data?.length ? (
        <>
          <table className="tv-soil-table mt-2 w-full text-sm">
            <thead className="tv-soil-table-head text-left text-xs text-muted">
              <tr><th className="py-1">Date</th><th>N</th><th>P</th><th>K</th><th>pH</th><th>EC</th></tr>
            </thead>
            <tbody className="tv-soil-table-body">
              {data.slice(0, 3).map((s) => (
                <tr key={s.id} className="tabular-nums">
                  <td className="py-1">{dateShort(s.tested_on || s.recorded_at)}</td>
                  <td>{num(s.nitrogen)} {s.nitrogen_unit || ""}</td>
                  <td>{num(s.phosphorus)} {s.phosphorus_unit || ""}</td>
                  <td>{num(s.potassium)} {s.potassium_unit || ""}</td>
                  <td>{num(s.ph, 2)}</td>
                  <td>{s.electrical_conductivity == null ? "â€”" : `${s.electrical_conductivity} ${s.ec_unit || ""}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 space-y-1">
            {data.slice(0, 3).map((s) => (
              <p key={s.id} className="text-xs text-muted">
                {s.laboratory || "Laboratory not specified"}
                {s.test_method ? ` Â· ${s.test_method}` : ""}
                {s.report_reference ? ` Â· Ref: ${s.report_reference}` : ""}
              </p>
            ))}
          </div>
        </>
      ) : <p className="text-sm text-muted">No soil tests recorded.</p>}

      <form className="mt-3 grid grid-cols-2 items-end gap-3 sm:grid-cols-3" aria-busy={add.isPending}
        onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
        <p className="col-span-2 text-xs font-semibold text-muted sm:col-span-3">Nutrient measurements</p>
        {nutrients.map(({ key, label }) => (
          <TextField key={key} label={label} type="number" step="any" min={0}
            value={vals[key]} onChange={(e) => setVals({ ...vals, [key]: e.target.value })} />
        ))}
        <TextField label="Soil pH" type="number" step="any" value={vals.ph}
          onChange={(e) => setVals({ ...vals, ph: e.target.value })} />
        <TextField label="Electrical conductivity" type="number" step="any" min={0}
          value={vals.electrical_conductivity}
          onChange={(e) => setVals({ ...vals, electrical_conductivity: e.target.value })} />

        <p className="col-span-2 mt-2 text-xs font-semibold text-muted sm:col-span-3">Nutrient units and methods</p>
        {nutrients.map(({ key, label }) => (
          <div key={`${key}-metadata`} className="contents">
            <TextField label={`${label} unit`} value={meta[`${key}_unit`]}
              onChange={(e) => setMeta({ ...meta, [`${key}_unit`]: e.target.value })} />
            <TextField label={`${label} test method`} value={meta[`${key}_method`]}
              onChange={(e) => setMeta({ ...meta, [`${key}_method`]: e.target.value })} />
          </div>
        ))}
        <TextField label="EC unit" value={meta.ec_unit} onChange={(e) => setMeta({ ...meta, ec_unit: e.target.value })} />
        <TextField label="EC test method" value={meta.ec_method} onChange={(e) => setMeta({ ...meta, ec_method: e.target.value })} />

        <p className="col-span-2 mt-2 text-xs font-semibold text-muted sm:col-span-3">Laboratory report details</p>
        <TextField label="Laboratory" value={meta.laboratory} onChange={(e) => setMeta({ ...meta, laboratory: e.target.value })} />
        <TextField label="General test method" value={meta.test_method} onChange={(e) => setMeta({ ...meta, test_method: e.target.value })} />
        <TextField label="Report reference" value={meta.report_reference} onChange={(e) => setMeta({ ...meta, report_reference: e.target.value })} />
        <TextField label="Test date" type="date" value={meta.tested_on} onChange={(e) => setMeta({ ...meta, tested_on: e.target.value })} />

        <button type="submit" className="btn-quiet"
          disabled={add.isPending || Object.values(vals).every((v) => v === "")}>Add test</button>
      </form>
      {add.error && <Banner kind="error"><p>{(add.error as Error).message}</p><button type="button" className="btn-quiet mt-3" disabled={add.isPending} onClick={() => add.mutate()}>Try again</button></Banner>}
      <p className="hint mt-2">Enter units and methods exactly as shown on the laboratory report. Do not assume a unit.</p>
    </div>
  );
}

export default function FarmDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["farm", id], queryFn: () => api<FD>(`/farms/${id}`) });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Form>({ resolver: zodResolver(fieldSchema) });
  const addField = useMutation({
    mutationFn: (v: Form) => api("/fields", { json: { farm_id: id, ...v, soil_type: v.soil_type || null, area: v.area ?? null, latitude: v.latitude ?? null, longitude: v.longitude ?? null } }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["farm", id] }); qc.invalidateQueries({ queryKey: ["fields"] }); reset(); },
  });
  const del = useMutation({ mutationFn: () => api(`/farms/${id}`, { method: "DELETE" }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["farm", id] }); qc.invalidateQueries({ queryKey: ["farms"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); nav("/app/farms"); } });

  if (isLoading) return <Spinner />;
  if (error || !data) return <Banner kind="error"><p>{(error as Error | null)?.message ?? "Farm not found."}</p><button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>Try again</button></Banner>;
  return (
    <div className="tv-farm-detail-workspace">
      <p className="mb-3 text-sm"><Link className="font-semibold text-forest underline" to="/app/farms">â† All farms</Link></p>
      <header className="tv-farm-detail-header">
  <div>
    <h1>{data.farm_name}</h1>
    <p>{[data.location, data.area ? `${data.area} ${data.area_unit}` : null].filter(Boolean).join(" · ")}</p>
  </div>
  <button type="button" aria-busy={del.isPending} disabled={del.isPending} className="tv-farm-delete-button" onClick={() => { if (window.confirm(`Delete ${data.farm_name} and all its fields? This cannot be undone.`)) del.mutate(); }}>Delete farm</button>
</header>
      <h2 className="tv-farm-fields-heading">Fields <span>{data.fields.length}</span></h2>
      {data.fields.length === 0 ? <Empty title="No fields yet">Add a field below. Add coordinates to get a field-specific weather forecast.</Empty> : (
        <ul className="tv-farm-detail-fields">
          {data.fields.map((f) => (
            <li key={f.id} className="tv-field-card tv-field-card-premium">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="font-bold text-forest">{f.field_name}</span>
                <span className="text-sm text-muted">{[f.area ? `${f.area} area units` : null, f.soil_type, f.latitude != null ? `${f.latitude}, ${f.longitude}` : "no coordinates"].filter(Boolean).join(" Â· ")}</span></div>
              <SoilPanel fieldId={f.id} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={handleSubmit((v) => addField.mutate(v))} aria-busy={addField.isPending} className="tv-add-field-form mt-10 grid gap-5 sm:grid-cols-2" noValidate>
        <h2 className="tv-add-field-heading sm:col-span-2">Add a field</h2>
        {addField.error && <div className="sm:col-span-2"><Banner kind="error"><p>{(addField.error as Error).message}</p><button type="button" className="btn-quiet mt-3" disabled={addField.isPending} onClick={() => { const retry = handleSubmit((v) => addField.mutate(v)); void retry(); }}>Try again</button></Banner></div>}
        <TextField label="Field name" {...register("field_name")} error={errors.field_name?.message} />
        <TextField label="Area" type="number" step="any" {...register("area")} error={errors.area?.message as string | undefined} />
        <TextField label="Soil type" placeholder="e.g. loam, clay loam" {...register("soil_type")} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Latitude" type="number" step="any" {...register("latitude")} error={errors.latitude?.message as string | undefined} />
          <TextField label="Longitude" type="number" step="any" {...register("longitude")} error={errors.longitude?.message as string | undefined} />
        </div>
        <div className="sm:col-span-2"><button type="submit" className="btn" disabled={addField.isPending}>Save field</button></div>
      </form>
    </div>
  );
}









