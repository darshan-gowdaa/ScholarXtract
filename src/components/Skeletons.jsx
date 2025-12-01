// src/components/Skeletons.jsx
import React from "react";

export function HeroSkeleton() {
  return (
    <div className="mb-4 h-24 sm:h-32 w-full rounded-2xl bg-white/5 animate-pulse" />
  );
}

export function InterfaceSkeleton() {
  return (
    <section className="space-y-6">
      <div className="w-full rounded-2xl bg-white/5 p-4 animate-pulse">
        <div className="h-12 rounded-md bg-white/10 mb-4" />
        <div className="h-8 rounded-md bg-white/10 mb-3" />
        <div className="h-8 rounded-md bg-white/10 mb-3 w-3/4" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-2 space-y-3">
          <div className="w-full h-8 rounded-md bg-white/5 animate-pulse" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="w-full h-12 rounded-md bg-white/6 animate-pulse"
            />
          ))}
        </div>

        <div className="space-y-3">
          <div className="w-full h-12 rounded-md bg-white/6 animate-pulse" />
          <div className="w-full h-12 rounded-md bg-white/6 animate-pulse" />
        </div>
      </div>
    </section>
  );
}

export function BulkSkeleton() {
  return (
    <section className="rounded-3xl border border-white/10 bg-black/40 px-4 py-10">
      <div className="space-y-4">
        <div className="h-6 w-1/3 rounded-md bg-white/10 animate-pulse" />
        <div className="h-40 rounded-lg bg-white/6 animate-pulse" />
        <div className="h-10 w-1/2 rounded-md bg-white/10 animate-pulse" />
      </div>
    </section>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="rounded-xl bg-black/60 px-6 py-4 text-white/80 backdrop-blur-sm">
        <div className="h-3 w-48 rounded-full bg-white/10 animate-pulse mb-2" />
        <div className="h-2 w-32 rounded-full bg-white/10 animate-pulse" />
      </div>
    </div>
  );
}

export default null;
