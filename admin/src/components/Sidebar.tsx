import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package2,
  PlusSquare,
  Tags,
  ShoppingBag,
  Users,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Products", to: "/products", icon: Package2 },
  { label: "New Product", to: "/products/new", icon: PlusSquare },
  { label: "Categories", to: "/categories", icon: Tags },
  { label: "Orders", to: "/orders", icon: ShoppingBag },
  { label: "Users", to: "/users", icon: Users },
];

export const Sidebar = () => {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col justify-between bg-white px-6 py-10 shadow-card lg:flex">
      <div className="space-y-8">
        <div>
          <div className="text-sm uppercase tracking-[0.4em] text-brand.rose">Olive Bloom</div>
          <h1 className="mt-2 text-2xl font-semibold text-brand.ink">Admin</h1>
        </div>
        <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.to === "/"} className="block">
                  {({ isActive }) => (
                    <div
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                        isActive ? "bg-brand.pink text-brand.ink" : "text-brand.ink/60 hover:bg-brand.bg"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </div>
                  )}
                </NavLink>
              );
            })}
        </nav>
      </div>
      <div className="rounded-2xl bg-brand.bg p-5 text-sm text-brand.ink/70">
        <p className="font-medium text-brand.ink">Tip</p>
        <p>Use the new product page to upload imagery via the presigned S3 workflow.</p>
      </div>
    </aside>
  );
};
