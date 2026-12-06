import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Banner, ConfidenceBar, Limitations, PageHeader } from "../../components/common/ui";
import { api } from "../../services/api";
import type { DiseaseResult } from "../../types";
import { titleCase } from "../../utils/format";

const MAX_MB = 8;
const OK = ["image/jpeg", "image/png", "image/webp"];

export default function DiseaseDetection() {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [model, setModel] = useState<"plant" | "cotton">("plant");
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => { if (!file) { setPreview(null); return; } const u = URL.createObjectURL(file); setPreview(u); return () => URL.revokeObjectURL(u); }, [file]);

  const m = useMutation({
    mutationFn: ({ file: f, model }: { file: File; model: "plant" | "cotton" }) => {
      const fd = new FormData();
      fd.append("file", f);
      const endpoint = model === "cotton" ? "/predictions/cotton-disease" : "/predictions/disease";
      return api<DiseaseResult>(endpoint, { form: fd });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard"] }),
  });
  const pick = (f: File | undefined) => {
    setLocalError(null);
    m.reset();
    setFile(null);
    if (!f) return;
    if (!OK.includes(f.type)) return setLocalError("Use a JPEG, PNG or WebP photo.");
    if (f.size > MAX_MB * 1024 * 1024) return setLocalError(`Photo is larger than ${MAX_MB} MB.`);
    setFile(f);
  };
  const r = m.data;
  return (
    <>
      <PageHeader title="Plant disease detection" subtitle="Choose a model and upload a clear leaf photo. Results are possible matches, not confirmed diagnoses." />
      <div className="tv-disease-layout grid gap-8 md:grid-cols-[18rem_1fr]">
        <div className="tv-disease-upload">
          <label htmlFor="disease-model" className="mb-2 block text-sm font-semibold">Detection model</label>
          <select id="disease-model" value={model} onChange={(e) => { setModel(e.target.value as "plant" | "cotton"); setFile(null); setLocalError(null); m.reset(); }} className="tv-disease-select mb-4 w-full rounded-md border border-forest/30 bg-white p-3 text-sm text-ink">
            <option value="plant">PlantVillage ? general plant diseases</option>
            <option value="cotton">Cotton SAR ? cotton leaf classes</option>
          </select>
          <button type="button" onClick={() => input.current?.click()} className="tv-disease-dropzone flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border-2 border-dashed border-forest/30 bg-soft text-sm text-muted hover:border-forest">
            {preview ? <img src={preview} alt="Selected leaf preview" className="h-full w-full object-cover" /> : "Choose or take a photo"}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" aria-label="Leaf photo" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" aria-busy={m.isPending} className="btn mt-4 w-full" disabled={!file || m.isPending} onClick={() => file && m.mutate({ file, model })}>{m.isPending ? "Analysing…" : "Analyse photo"}</button>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-xs text-muted"><li>One leaf, in focus, in daylight</li><li>Fill the frame; avoid shadows</li><li>Max {MAX_MB} MB</li></ul>
        </div>
        <div className="tv-disease-results" aria-live="polite">
          {localError && <Banner kind="error">{localError}</Banner>}
          {m.error && <Banner kind={(m.error as { status?: number }).status === 503 ? "warn" : "error"}>{(m.error as Error).message}</Banner>}
          {r && (
            <section className="tv-disease-result">
              {r.is_uncertain ? (<><p className="text-sm text-muted">Result</p><p className="text-3xl font-extrabold text-amber">Not sure</p></>) : (<><p className="text-sm text-muted">Possible match</p><p className="text-3xl font-extrabold text-forest">{titleCase(r.predicted_class)}</p></>)}
              {model === "cotton" && r.category && <p className="mt-2 text-xs text-muted">Class category: {titleCase(r.category.replaceAll("_", " "))}</p>}
              <p className="mt-2 text-sm">{r.message}</p>
              <div className="mt-6 space-y-4"><h2 className="font-bold">Closest classes</h2>{r.alternatives.map((a) => <ConfidenceBar key={a.label} label={titleCase(a.label)} value={a.probability} />)}</div>
              <Limitations items={r.limitations} source={r.data_source} version={r.model_version} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}
