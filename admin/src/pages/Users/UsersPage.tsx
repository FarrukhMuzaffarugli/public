import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import type { User } from "../../types/api";

const fetchUsers = async () => {
  const response = await api.get<User[]>("/users");
  return response.data;
};

export const UsersPage = () => {
  const usersQuery = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
  const users = usersQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-brand.ink">Users</h2>
        <p className="text-sm text-brand.ink/60">View registered shoppers and admin roles.</p>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-brand.ink">User directory</h3>
        {usersQuery.isLoading && <p className="text-sm text-brand.ink/60">Loading users…</p>}
        {!usersQuery.isLoading && users.length === 0 && (
          <p className="text-sm text-brand.ink/60">No users yet.</p>
        )}
        {users.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm text-brand.ink/80">
              <thead>
                <tr className="text-xs uppercase tracking-[0.2em] text-brand.rose">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Roles</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.user_id} className="border-t border-brand.bg">
                    <td className="px-4 py-3">
                      <p className="font-medium text-brand.ink">{user.name}</p>
                      <p className="text-xs text-brand.ink/40">{user.user_id}</p>
                    </td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">{user.roles.join(", ")}</td>
                    <td className="px-4 py-3">{new Date(user.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
