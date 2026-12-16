import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import type { z } from "zod";
import { Banner, TextField } from "../../components/common/ui";
import { useAuth } from "../../hooks/useAuth";
import { loginSchema } from "../../utils/schemas";
import AuthShell from "./AuthShell";

type Form = z.infer<typeof loginSchema>;

export default function Login() {
  const { login, user } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(loginSchema) });

  if (user) return <Navigate to="/app" replace />;

  const onSubmit = async (v: Form) => {
    setError(null);
    try {
      await login(v.email, v.password);
      nav(
        (loc.state as { from?: string } | null)?.from ?? "/app",
        { replace: true },
      );
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <AuthShell
      className="tv-login-scene"
      title="Welcome back."
      subtitle="Sign in with your registered email address and password to access your agricultural workspace."
      intro={
        <>
          <span className="tv-login-kicker">INTELLIGENCE THAT GROWS</span>
          <h2>
            Better field
            <br />
            decisions begin
            <br />
            <em>with clarity.</em>
          </h2>
          <p>
            Your agricultural workspace brings field information,
            planning tools and decision support together.
          </p>
          <div className="tv-login-points">
            <span>FIELD CONTEXT</span>
            <span>INFORMED PLANNING</span>
            <span>EVIDENCE-LED INSIGHT</span>
          </div>
        </>
      }
      footer={
        <>
          New to TERRAVANT?{" "}
          <Link
            className="font-semibold text-forest underline"
            to="/register"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {error && <Banner kind="error">{error}</Banner>}

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register("email")}
          error={errors.email?.message}
          hint="Use the email address associated with your TERRAVANT account."
        />

        <div className="space-y-2">
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            {...register("password")}
            error={errors.password?.message}
          />
          <div className="text-right">
            <Link
              className="text-sm font-semibold text-forest underline"
              to="/forgot-password"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <button
          type="submit"
          className="btn w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
