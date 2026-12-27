import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getWeightMode } from "@/lib/settings";
import { AppShell } from "@/components/AppShell";
import { Flash } from "@/components/Flash";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, weightMode] = await Promise.all([
    getCurrentUser(),
    getWeightMode(),
  ]);
  return (
    <AppShell user={user} weightMode={weightMode}>
      <Suspense fallback={null}>
        <Flash />
      </Suspense>
      {children}
    </AppShell>
  );
}