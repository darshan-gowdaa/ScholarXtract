// src/components/skeletons/Skeletons.jsx
import React from "react";

const ShimmerLine = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden rounded-md bg-white/5 ${className}`}
  >
    <div
      className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"
    />
  </div>
);

export function HeroSkeleton() {
  return (
    <div className="mb-4 flex flex-col items-center gap-4">
      <ShimmerLine className="h-8 sm:h-12 w-3/4 rounded-full" />
      <ShimmerLine className="h-4 sm:h-6 w-1/2 rounded-full" />
      <ShimmerLine className="mt-4 h-14 sm:h-16 w-full max-w-sm rounded-[24px]" />
    </div>
  );
}

export function InterfaceSkeleton() {
  return (
    <section className="space-y-6">
      <div className="w-full rounded-[28px] border border-white/5 bg-white-[0.02] p-4 sm:p-6 backdrop-blur-xl">
        <ShimmerLine className="h-14 rounded-2xl mb-6" />
        <ShimmerLine className="h-8 rounded-lg mb-4 w-1/3" />
        <div className="grid grid-cols-3 gap-3">
          <ShimmerLine className="h-24 rounded-2xl col-span-1" />
          <ShimmerLine className="h-24 rounded-2xl col-span-1" />
          <ShimmerLine className="h-24 rounded-2xl col-span-1" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-2 space-y-3">
          <ShimmerLine className="w-1/4 h-6 mb-4 rounded-full" />
          {Array.from({ length: 4 }).map((_, i) => (
            <ShimmerLine key={i} className="w-full h-16 rounded-2xl" />
          ))}
        </div>

        <div className="space-y-3">
          <ShimmerLine className="w-1/3 h-6 mb-4 rounded-full" />
          <ShimmerLine className="w-full h-40 rounded-3xl" />
        </div>
      </div>
    </section>
  );
}

export function BulkSkeleton() {
  return (
    <section className="rounded-[32px] border border-white/5 bg-white-[0.02] px-6 py-10 backdrop-blur-xl">
      <div className="space-y-6">
        <ShimmerLine className="h-8 w-1/3 rounded-full" />
        <ShimmerLine className="h-48 rounded-[24px]" />
        <div className="grid grid-cols-2 gap-4">
          <ShimmerLine className="h-12 rounded-xl" />
          <ShimmerLine className="h-12 rounded-xl" />
        </div>
      </div>
    </section>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md">
      <div className="rounded-2xl border border-white/10 bg-black/60 px-8 py-6 flex flex-col items-center gap-4">
        <ShimmerLine className="h-10 w-10 rounded-full" />
        <ShimmerLine className="h-3 w-40 rounded-full" />
        <ShimmerLine className="h-2 w-24 rounded-full" />
      </div>
    </div>
  );
}

export default null;
