import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Activity, BrainCircuit, CheckCircle2, CircleAlert, Database,
  RefreshCw, ScrollText, ShieldAlert, ShieldCheck, Users,
} from "lucide-react";
import { Banner, PageHeader, Spinner } from "../../components/common/ui";
import { useAuth } from "../../hooks/useAuth";
import { api } from "../../services/api";
import type { User } from "../../types";
import { dateShort } from "../../utils/format";

interface Models {
  artifacts_present: Record<string, boolean>;
  versions: {
    id: string;
    model_name: string;
    version: string;
    model_type: string;
    data_source: string | null;
    deployment_status: string;
    metrics: Record<string, unknown> | null;
  }[];
}

interface Audit {
  id: string;
  action: string;
  resource: string | null;
  user_id: string | null;
  created_at: string;
  details: Record<string, unknown> | null;
}

const TABS = ["Users", "Models", "Audit log"] as const;

function Status({ value }: { value: string }) {
  const active = value === "active";
  return (
    <span className={`tv-admin-status ${active ? "is-active" : value === "suspended" || value === "retired" ? "is-inactive" : "is-pending"}`}>
      <span className="tv-admin-status-dot" />
      {value.replaceAll("_", " ")}
    </span>
  );
}

function Metric({
  icon, label, value, detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="tv-admin-metric">
      <span className="tv-admin-metric-icon">{icon}</span>
      <span className="tv-admin-metric-label">{label}</span>
      <strong>{value}</strong>
      <span className="tv-admin-metric-detail">{detail}</span>
    </div>
  );
}

export default function Admin() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole("admin");
  const tabs = isAdmin ? TABS : (["Models"] as const);
  const [tab, setTab] = useState<(typeof TABS)[number]>(tabs[0]);

  return (
    <div className="tv-admin-page">
      <PageHeader
        title="Administration"
        subtitle="Manage platform access, model deployments and security activity."
      />

      <div className="tv-admin-intro">
        <div className="tv-admin-intro-icon"><ShieldCheck /></div>
        <div>
          <p className="tv-account-eyebrow">PLATFORM CONTROL</p>
          <strong>Operational oversight</strong>
          <p>Review system readiness and keep platform activity accountable.</p>
        </div>
        <span className="tv-admin-access">{isAdmin ? "Administrator access" : "Read-only access"}</span>
      </div>

      <div role="tablist" aria-label="Administration sections" className="tv-admin-tabs">
        {tabs.map((item) => (
          <button
            type="button"
            key={item}
            role="tab"
            aria-selected={tab === item}
            onClick={() => setTab(item)}
            className={`tv-admin-tab ${tab === item ? "is-active" : ""}`}
          >
            {item === "Users" ? <Users /> : item === "Models" ? <BrainCircuit /> : <ScrollText />}
            {item}
          </button>
        ))}
      </div>

      {tab === "Users" && <UsersTab />}
      {tab === "Models" && <ModelsTab isAdmin={isAdmin} />}
      {tab === "Audit log" && <AuditTab />}
    </div>
  );
}

function UsersTab() {
  const qc = useQueryClient();
  const { user: me } = useAuth();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api<User[]>("/admin/users"),
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/admin/users/${id}/status`, { method: "PATCH", json: { status } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  if (isLoading) return <Spinner />;
  if (error) return (
    <Banner kind="error">
      {(error as Error).message}
      <button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>Try again</button>
    </Banner>
  );

  const users = data ?? [];
  const active = users.filter((u) => u.status === "active").length;
  const suspended = users.filter((u) => u.status === "suspended").length;

  return (
    <section className="tv-admin-section">
      <div className="tv-admin-metrics">
        <Metric icon={<Users />} label="Registered accounts" value={users.length} detail="Accounts in the platform" />
        <Metric icon={<CheckCircle2 />} label="Active accounts" value={active} detail="Currently active" />
        <Metric icon={<ShieldAlert />} label="Suspended accounts" value={suspended} detail="Access restricted" />
      </div>

      <div className="tv-admin-section-heading">
        <div>
          <p className="tv-account-eyebrow">ACCESS MANAGEMENT</p>
          <h2>Platform users</h2>
          <p>Review account roles and manage access status.</p>
        </div>
        <span className="tv-admin-record-count">{users.length} accounts</span>
      </div>

      <div className="tv-admin-table-wrap overflow-x-auto">
        <table className="tv-admin-table w-full text-left text-sm">
          <thead className="tv-admin-table-head text-xs text-muted">
            <tr>
              <th className="py-3">Account</th>
              <th>Roles</th>
              <th>Joined</th>
              <th>Status</th>
              <th className="text-right">Access</th>
            </tr>
          </thead>
          <tbody className="tv-admin-table-body divide-y divide-forest/10">
            {users.map((u) => (
              <tr className="tv-admin-table-row" key={u.id}>
                <td className="py-4">
                  <div className="tv-admin-user">
                    <span className="tv-admin-user-avatar">{u.full_name?.trim().charAt(0).toUpperCase() || "U"}</span>
                    <span>
                      <strong>{u.full_name}</strong>
                      <small>{u.email}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <div className="tv-admin-role-list">
                    {u.role_names.map((role) => <span className="tv-admin-role" key={role}>{role}</span>)}
                  </div>
                </td>
                <td className="whitespace-nowrap">{dateShort(u.created_at)}</td>
                <td><Status value={u.status} /></td>
                <td className="text-right">
                  {u.id === me?.id ? (
                    <span className="tv-admin-self-label">Your account</span>
                  ) : (
                    <button
                      type="button"
                      aria-busy={setStatus.isPending}
                      disabled={setStatus.isPending}
                      className={`tv-admin-action ${u.status === "active" ? "is-danger" : "is-positive"}`}
                      onClick={() => setStatus.mutate({
                        id: u.id,
                        status: u.status === "active" ? "suspended" : "active",
                      })}
                    >
                      {u.status === "active" ? "Suspend" : "Reactivate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!users.length && <tr><td colSpan={5} className="py-10 text-center text-muted">No user accounts found.</td></tr>}
          </tbody>
        </table>
      </div>
      {setStatus.error && <Banner kind="error">{(setStatus.error as Error).message}</Banner>}
    </section>
  );
}

function ModelsTab({ isAdmin }: { isAdmin: boolean }) {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-models"],
    queryFn: () => api<Models>("/admin/models"),
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api(`/admin/models/${id}`, { method: "PATCH", json: { deployment_status: status } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-models"] }),
  });

  if (isLoading) return <Spinner />;
  if (error || !data) return (
    <Banner kind="error">
      {(error as Error | null)?.message ?? "Could not load models."}
      <button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>Try again</button>
    </Banner>
  );

  const versions = data.versions ?? [];
  const artifacts = Object.values(data.artifacts_present ?? {});
  const available = artifacts.filter(Boolean).length;
  const active = versions.filter((v) => v.deployment_status === "active").length;

  return (
    <section className="tv-admin-section">
      <div className="tv-admin-metrics">
        <Metric icon={<BrainCircuit />} label="Registered models" value={versions.length} detail="Model versions tracked" />
        <Metric icon={<Activity />} label="Active deployments" value={active} detail="Currently marked active" />
        <Metric icon={<Database />} label="Available artifacts" value={`${available}/${artifacts.length}`} detail="Model files detected" />
      </div>

      <div className="tv-admin-section-heading">
        <div>
          <p className="tv-account-eyebrow">MODEL OPERATIONS</p>
          <h2>Model registry</h2>
          <p>Deployment status, artifact availability and data provenance.</p>
        </div>
        <button type="button" className="tv-admin-refresh" onClick={() => void qc.invalidateQueries({ queryKey: ["admin-models"] })}>
          <RefreshCw /> Refresh
        </button>
      </div>

      <div className="tv-admin-artifacts">
        <div className="tv-admin-artifacts-heading">
          <div>
            <strong>Artifact availability</strong>
            <p>Runtime checks reported by the backend.</p>
          </div>
          <span>{available} of {artifacts.length} available</span>
        </div>
        <div className="tv-admin-artifact-list">
          {Object.entries(data.artifacts_present ?? {}).map(([name, present]) => (
            <div className="tv-admin-artifact" key={name}>
              {present ? <CheckCircle2 className="is-present" /> : <CircleAlert className="is-missing" />}
              <span>{name.replaceAll("_", " ")}</span>
              <Status value={present ? "available" : "missing"} />
            </div>
          ))}
          {!artifacts.length && <p className="text-sm text-muted">No artifact checks were returned.</p>}
        </div>
      </div>

      <div className="tv-admin-section-heading">
        <div>
          <h2>Registered versions</h2>
          <p>Review each model's type, source and deployment state.</p>
        </div>
        <span className="tv-admin-record-count">{versions.length} versions</span>
      </div>

      <div className="tv-admin-table-wrap overflow-x-auto">
        <table className="tv-admin-table w-full text-left text-sm">
          <thead className="tv-admin-table-head text-xs text-muted">
            <tr>
              <th className="py-3">Model</th>
              <th>Version</th>
              <th>Type</th>
              <th>Data source</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody className="tv-admin-table-body divide-y divide-forest/10">
            {versions.map((v) => {
              const synthetic = v.data_source?.toLowerCase().startsWith("synthetic") ?? false;
              return (
                <tr className="tv-admin-table-row" key={v.id}>
                  <td className="py-4 font-semibold">{v.model_name}</td>
                  <td><span className="tv-admin-version">{v.version}</span></td>
                  <td>{v.model_type}</td>
                  <td>
                    <span className={synthetic ? "tv-admin-data-warning" : "tv-admin-data-source"}>
                      {synthetic && <CircleAlert />}
                      {v.data_source ?? "Not specified"}
                    </span>
                  </td>
                  <td>
                    {isAdmin ? (
                      <select
                        aria-label={`Status of ${v.model_name}`}
                        className="tv-admin-status-select"
                        value={v.deployment_status}
                        disabled={setStatus.isPending}
                        onChange={(e) => setStatus.mutate({ id: v.id, status: e.target.value })}
                      >
                        {["staged", "active", "retired"].map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    ) : <Status value={v.deployment_status} />}
                  </td>
                </tr>
              );
            })}
            {!versions.length && <tr><td colSpan={5} className="py-10 text-center text-muted">No model versions registered.</td></tr>}
          </tbody>
        </table>
      </div>
      {setStatus.error && <Banner kind="error">{(setStatus.error as Error).message}</Banner>}
      <p className="tv-admin-note">A model marked active is a deployment registry status, not a guarantee of prediction quality. Review its evaluation and data provenance before relying on outputs.</p>
    </section>
  );
}

function AuditTab() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-audit"],
    queryFn: () => api<Audit[]>("/admin/audit-logs?limit=100"),
  });

  if (isLoading) return <Spinner />;
  if (error) return (
    <Banner kind="error">
      {(error as Error).message}
      <button type="button" className="btn-quiet mt-3" onClick={() => void refetch()}>Try again</button>
    </Banner>
  );

  const events = data ?? [];

  return (
    <section className="tv-admin-section">
      <div className="tv-admin-metrics tv-admin-metrics-single">
        <Metric icon={<ScrollText />} label="Recent audit events" value={events.length} detail="Latest records returned by the audit service" />
      </div>

      <div className="tv-admin-section-heading">
        <div>
          <p className="tv-account-eyebrow">SECURITY & ACCOUNTABILITY</p>
          <h2>Audit activity</h2>
          <p>Recent recorded actions across the platform.</p>
        </div>
        <span className="tv-admin-record-count">Latest {events.length}</span>
      </div>

      <div className="tv-admin-table-wrap overflow-x-auto">
        <table className="tv-admin-table w-full text-left text-sm">
          <thead className="tv-admin-table-head text-xs text-muted">
            <tr>
              <th className="py-3">Time</th>
              <th>Action</th>
              <th>Resource</th>
              <th>Actor ID</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody className="tv-admin-table-body divide-y divide-forest/10">
            {events.map((event) => (
              <tr className="tv-admin-table-row" key={event.id}>
                <td className="whitespace-nowrap py-4">{new Date(event.created_at).toLocaleString()}</td>
                <td><span className="tv-admin-audit-action">{event.action.replaceAll("_", " ")}</span></td>
                <td>{event.resource ?? "—"}</td>
                <td className="tv-admin-actor">{event.user_id ?? "System"}</td>
                <td className="max-w-xs">
                  <details className="tv-admin-details">
                    <summary>{event.details ? "View details" : "—"}</summary>
                    {event.details && <pre>{JSON.stringify(event.details, null, 2)}</pre>}
                  </details>
                </td>
              </tr>
            ))}
            {!events.length && <tr><td colSpan={5} className="py-10 text-center text-muted">No audit events found.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="tv-admin-note">This view displays the latest records returned by the audit endpoint; it does not represent a complete historical export.</p>
    </section>
  );
}
