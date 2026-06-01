"use client";

import type { PropsWithChildren } from "react";
import { BottomNav } from "@/components/BottomNav";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { RegisterServiceWorker } from "@/components/RegisterServiceWorker";
import { RestTimerProvider } from "@/features/gym/timer/RestTimerProvider";
import { RestTimerBar } from "@/features/gym/components/RestTimerBar";

export function Providers({ children }: PropsWithChildren) {
  return (
    <RestTimerProvider>
      <div className="relative min-h-dvh pb-24">
        {/* Ambient gradient orbs */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-32 left-1/4 h-[400px] w-[400px] rounded-full bg-emerald-500/[0.07] blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-blue-500/[0.05] blur-[150px]" />
          <div className="absolute left-0 top-1/2 h-[300px] w-[300px] rounded-full bg-purple-500/[0.04] blur-[100px]" />
        </div>
        <main className="relative mx-auto w-full max-w-2xl animate-fade-in px-4 pt-4 sm:px-6 md:px-8 md:pt-8">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
      <RestTimerBar />
      <BottomNav />
      <RegisterServiceWorker />
    </RestTimerProvider>
  );
}
