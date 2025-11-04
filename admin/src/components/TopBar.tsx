import { LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export const TopBar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between rounded-2xl bg-white px-6 py-4 shadow-card">
      <div>
        <p className="text-sm uppercase tracking-[0.4em] text-brand.rose">Olive Bloom Admin</p>
        <h2 className="text-xl font-semibold text-brand.ink">Welcome back, {user?.name ?? "admin"}</h2>
      </div>
      <button type="button" onClick={logout} className="btn-secondary inline-flex items-center gap-2">
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </header>
  );
};
