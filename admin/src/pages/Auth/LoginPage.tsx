import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";
import type { Location } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { extractError } from "../../lib/api";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const from = (location.state as { from?: Location })?.from?.pathname ?? "/";

  const onSubmit = handleSubmit(async (values) => {
    try {
      setLoading(true);
      setError(null);
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      const apiError = extractError(err);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand.bg px-4 py-12">
      <div className="card w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="text-sm uppercase tracking-[0.4em] text-brand.rose">Olive Bloom</div>
          <h1 className="mt-2 text-2xl font-semibold text-brand.ink">Admin Console</h1>
          <p className="mt-2 text-sm text-brand.ink/60">Sign in to update the collection.</p>
        </div>
        <form className="space-y-5" onSubmit={onSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-brand.ink">Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-brand.rose">{errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-brand.ink">Password</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-sm text-brand.rose">{errors.password.message}</p>
            )}
          </div>
          {error && <div className="rounded-2xl bg-brand.pink/50 px-4 py-3 text-sm text-brand.ink">{error}</div>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-brand.ink/50">
          Use the seeded admin account documented in the backend README.
        </p>
      </div>
    </div>
  );
};
