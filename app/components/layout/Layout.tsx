import { SiteHeader } from "@/components/ufma/site-header";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
        <SiteHeader />
        <main className="min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </main>
      </div>
  );
}
