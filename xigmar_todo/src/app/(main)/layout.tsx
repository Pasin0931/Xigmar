import Sidebar from "@/components/items/sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto px-9 py-6">
        {children}
      </main>
    </div>
  );
}
