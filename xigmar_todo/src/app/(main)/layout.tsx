import Sidebar from "@/components/items/sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto px-4 py-4 md:px-9 md:py-6">
        {children}
      </main>
    </div>
  );
}
