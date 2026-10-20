import { HeaderActionsProvider } from "@agent-native/toolkit/app-shell";

import { SiteHeader } from "@/components/ufma/site-header";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <HeaderActionsProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
        <SiteHeader />
        <main className="agent-native-app-main min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </main>
      </div>
    </HeaderActionsProvider>
  );
}
