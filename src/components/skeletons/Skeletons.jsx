// src/components/skeletons/Skeletons.jsx
import React from "react";

const ShimmerLine = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden bg-white/5 ${className}`}
  >
    <div
      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"
    />
  </div>
);

export function HeroSkeleton() {
  return (
    <div className="mb-4 flex flex-col items-center gap-4">
      <ShimmerLine className="h-10 sm:h-12 w-2/3 max-w-md rounded-full" />
      <ShimmerLine className="h-5 sm:h-6 w-1/2 max-w-sm rounded-full" />
      <ShimmerLine className="mt-6 h-14 sm:h-16 w-full max-w-2xl rounded-full" />
    </div>
  );
}

export function InterfaceSkeleton() {
  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      {/* Search Form Skeleton */}
      <div className="w-full rounded-[32px] border border-white/10 bg-white/5 p-6 backdrop-blur-xl flex flex-col gap-5 sm:flex-row sm:items-center">
        <ShimmerLine className="flex-1 h-14 rounded-full" />
        <ShimmerLine className="h-14 w-full sm:w-32 rounded-full" />
      </div>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <ShimmerLine className="h-32 rounded-3xl" />
        <ShimmerLine className="h-32 rounded-3xl" />
      </div>

      {/* Table Skeleton */}
      <div className="w-full rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur-xl space-y-4">
        <div className="flex justify-between items-center mb-6">
          <ShimmerLine className="h-6 w-1/3 rounded-full" />
          <ShimmerLine className="h-8 w-24 rounded-full" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <ShimmerLine key={i} className="w-full h-12 rounded-xl" />
        ))}
      </div>
    </section>
  );
}

export function BulkSkeleton() {
  return (
    <section className="w-full rounded-[32px] border border-white/10 bg-white/5 px-6 py-8 backdrop-blur-xl">
      <div className="space-y-8 flex flex-col items-center">
        <ShimmerLine className="h-8 w-48 rounded-full" />
        <ShimmerLine className="h-64 w-full max-w-2xl rounded-3xl border border-dashed border-white/20 bg-transparent" />
        <ShimmerLine className="h-12 w-40 rounded-full" />
      </div>
    </section>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="rounded-3xl border border-white/10 bg-black/80 px-10 py-8 flex flex-col items-center gap-5 shadow-2xl">
        <ShimmerLine className="h-12 w-12 rounded-full" />
        <ShimmerLine className="h-4 w-48 rounded-full" />
        <ShimmerLine className="h-3 w-32 rounded-full opacity-60" />
      </div>
    </div>
  );
}

export default null;
