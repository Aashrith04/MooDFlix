import React from 'react';

const SkeletonSectionRow = () => {
  return (
    <div className="space-y-4 my-8 animate-pulse">
      {/* Title & Badge Skeleton */}
      <div className="flex items-center gap-3">
        <div className="h-7 w-48 bg-zinc-800 rounded-xl skeleton-pulse" />
        <div className="h-5 w-12 bg-zinc-800 rounded-full skeleton-pulse" />
      </div>

      {/* Horizontal Cards Row Skeleton */}
      <div className="flex gap-5 overflow-hidden py-2">
        {[...Array(5)].map((_, idx) => (
          <div
            key={idx}
            className="w-64 shrink-0 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl flex flex-col h-[400px]"
          >
            <div className="w-full aspect-[2/3] skeleton-pulse" />
            <div className="p-4 space-y-3">
              <div className="h-4 w-3/4 bg-zinc-800 rounded skeleton-pulse" />
              <div className="h-3 w-1/2 bg-zinc-800 rounded skeleton-pulse" />
              <div className="h-8 w-full bg-zinc-800 rounded-xl skeleton-pulse mt-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkeletonSectionRow;
