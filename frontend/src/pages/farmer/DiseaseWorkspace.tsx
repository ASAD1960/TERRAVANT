import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Banner, ConfidenceBar, Limitations, PageHeader } from "../../components/common/ui";
import { api } from "../../services/api";
import type { DiseaseResult } from "../../types";
import { titleCase } from "../../utils/format";

type Model = "plant" | "cotton";

const CONFIG = {
  plant: {
    title: "Plant Disease Detection",
    subtitle: "PlantVillage disease screening workspace.",
    description: "Screen plant leaf photos using the general PlantVillage-trained model.",
    endpoint: "/predictions/disease",
    eyebrow: "GENERAL PLANT HEALTH",
    accent: "plant",
    details: ["PlantVillage model", "38 disease and healthy classes", "General plant leaf screening"],
    guidance: "Use a clear, well-lit photo of one plant leaf. This model is intended for general plant disease screening.",
  },
  cotton: {
    title: "Cotton Disease Detection",
    subtitle: "Dedicated cotton disease screening workspace.",
    description: "Screen cotton leaf photos using the separate cotton-focused model.",
    endpoint: "/predictions/cotton-disease",
    eyebrow: "COTTON HEALTH INTELLIGENCE",
    accent: "cotton",
    details: ["Cotton-specific model", "Dedicated cotton classification", "Cotton leaf screening"],
    guidance: "Use a clear photo of a cotton leaf or affected plant area. Results are model predictions and should be checked against field symptoms.",
  },
} satisfies Record<Model, {
  title: string;
  subtitle: string;
  description: string;
  endpoint: string;
  eyebrow: string;
  accent: string;
  details: string[];
  guidance: string;
}>;

const MAX_MB = 8;
const OK = ["image/jpeg", "image/png", "image/webp"];

export default function DiseaseWorkspace({ model }: { model: Model }) {
  const config = CONFIG[model];
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const mutation = useMutation({
    mutationFn: (selectedFile: File) => {
      const form = new FormData();
      form.append("file", selectedFile);
      return api<DiseaseResult>(config.endpoint, { form });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard"] }),
  });

  const pick = (selected?: File) => {
    setLocalError(null);
    mutation.reset();
    setFile(null);
    if (!selected) return;
    if (!OK.includes(selected.type)) {
      setLocalError("Use a JPEG, PNG or WebP photo.");
      return;
    }
    if (selected.size > MAX_MB * 1024 * 1024) {
      setLocalError(`Photo is larger than ${MAX_MB} MB.`);
      return;
    }
    setFile(selected);
  };

  const result = mutation.data;

  return (
    <div className={`tv-disease-workspace tv-disease-workspace-${config.accent}`}>
      <PageHeader title={config.title} subtitle={config.subtitle} />

      <div className="tv-disease-workspace-layout">
        <aside className="tv-disease-workspace-sidebar" aria-label={`${config.title} navigation`}>
          <div className="tv-disease-workspace-brand">
            <span className="tv-disease-workspace-mark" aria-hidden="true">{model === "plant" ? "P" : "C"}</span>
            <div>
              <span>MODEL WORKSPACE</span>
              <strong>{model === "plant" ? "PlantVillage" : "Cotton"} Lab</strong>
            </div>
          </div>
          <nav className="tv-disease-workspace-nav">
            <a href="#workspace-overview" className="is-active">Overview</a>
            <a href="#workspace-scan">New scan</a>
            <a href="#workspace-model">Model information</a>
            <a href="#workspace-result">Latest result</a>
          </nav>
          <div className="tv-disease-workspace-sidebar-note">
            <span>ACTIVE MODEL</span>
            <strong>{model === "plant" ? "PlantVillage" : "Cotton-specific"}</strong>
            <p>{config.description}</p>
          </div>
        </aside>

        <div className="tv-disease-workspace-main">
          <section id="workspace-overview" className="tv-disease-overview">
            <div>
              <span className="tv-disease-eyebrow">{config.eyebrow}</span>
              <h2>{model === "plant" ? "Plant health" : "Cotton health"} dashboard</h2>
              <p>{config.description}</p>
            </div>
            <div className="tv-disease-status"><span /> Model workspace ready</div>
          </section>

          <div className="tv-disease-info-grid" id="workspace-model">
            {config.details.map((detail, index) => (
              <article className="tv-disease-info-card" key={detail}>
                <span>{["MODEL", "COVERAGE", "PURPOSE"][index]}</span>
                <strong>{detail}</strong>
              </article>
            ))}
          </div>

          <section id="workspace-scan" className="tv-disease-scan-panel">
            <div className="tv-disease-section-heading">
              <div>
                <span>IMAGE ANALYSIS</span>
                <h3>Start a new scan</h3>
                <p>Upload a photo to analyse it with this workspace's dedicated model.</p>
              </div>
              <span className="tv-disease-scan-number">01 / SCAN</span>
            </div>

            <div className="tv-disease-scan-layout">
              <div className="tv-disease-upload">
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="tv-disease-dropzone"
                  aria-label="Choose a leaf photo"
                >
                  {preview
                    ? <img src={preview} alt="Selected plant preview" />
                    : <span className="tv-disease-upload-prompt"><strong>Choose or take a photo</strong><small>JPEG, PNG or WebP · Maximum {MAX_MB} MB</small></span>}
                </button>
                <input
                  ref={input}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  className="sr-only"
                  aria-label="Leaf photo"
                  onChange={(event) => {
                    pick(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <button
                  type="button"
                  className="btn mt-4 w-full"
                  disabled={!file || mutation.isPending}
                  onClick={() => file && mutation.mutate(file)}
                  aria-busy={mutation.isPending}
                >
                  {mutation.isPending ? "Analysing..." : "Analyse with this model"}
                </button>
                {localError && <div className="mt-3"><Banner kind="error">{localError}</Banner></div>}
                {mutation.error && (
                  <div className="mt-3">
                    <Banner kind={(mutation.error as { status?: number }).status === 503 ? "warn" : "error"}>
                      <p>{(mutation.error as Error).message}</p>
                      <button type="button" className="btn-quiet mt-3" disabled={!file || mutation.isPending} onClick={() => file && mutation.mutate(file)}>Try again</button>
                    </Banner>
                  </div>
                )}
              </div>

              <div className="tv-disease-scan-guidance">
                <h4>Photo guidelines</h4>
                <ul>
                  <li>Capture one leaf or affected plant area</li>
                  <li>Use daylight and keep the subject in focus</li>
                  <li>Avoid shadows and blurry images</li>
                  <li>Keep the image below {MAX_MB} MB</li>
                </ul>
                <div className="tv-disease-guidance-note">
                  <strong>Model guidance</strong>
                  <p>{config.guidance}</p>
                </div>
              </div>
            </div>
          </section>

          <section id="workspace-result" className="tv-disease-latest">
            <div className="tv-disease-section-heading">
              <div>
                <span>ANALYSIS OUTPUT</span>
                <h3>Latest result</h3>
                <p>Predictions from this model appear here after analysis.</p>
              </div>
            </div>

            {result ? (
              <div className="tv-disease-result">
                {result.is_uncertain ? (
                  <>
                    <p className="text-sm text-muted">Result</p>
                    <p className="text-3xl font-extrabold text-amber">Not sure</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted">Possible match</p>
                    <p className="text-3xl font-extrabold text-forest">{titleCase(result.predicted_class)}</p>
                  </>
                )}
                {model === "cotton" && result.category && <p className="mt-2 text-xs text-muted">Class category: {titleCase(result.category.replaceAll("_", " "))}</p>}
                <p className="mt-2 text-sm">{result.message}</p>
                <div className="mt-6 space-y-4">
                  <h4 className="font-bold">Closest classes</h4>
                  {result.alternatives.map((alternative) => (
                    <ConfidenceBar key={alternative.label} label={titleCase(alternative.label)} value={alternative.probability} />
                  ))}
                </div>
                <Limitations items={result.limitations} source={result.data_source} version={result.model_version} />
              </div>
            ) : (
              <div className="tv-disease-empty">
                <span aria-hidden="true">+</span>
                <strong>No scan results yet</strong>
                <p>Upload a suitable image and run an analysis to see this model's prediction here.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
