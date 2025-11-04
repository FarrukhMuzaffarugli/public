import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export const MainLayout = () => {
  return (
    <div className="min-h-screen bg-brand.bg lg:pl-80">
      <Sidebar />
      <div className="px-4 py-8 lg:ml-72 lg:px-10">
        <TopBar />
        <main className="mt-8 space-y-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
