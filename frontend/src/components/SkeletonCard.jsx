import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl flex flex-col h-full animate-pulse">
      {/* Poster Skeleton */}
      <div className="w-full aspect-[2/3] skeleton-pulse relative" />

      {/* Content Skeleton */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div className="flex items-center justify-between">
          <div className="h-5 w-3/4 bg-zinc-800 rounded-md skeleton-pulse" />
          <div className="h-5 w-10 bg-zinc-800 rounded-md skeleton-pulse" />
        </div>

        <div className="flex gap-2">
          <div className="h-4 w-14 bg-zinc-800 rounded-full skeleton-pulse" />
          <div className="h-4 w-14 bg-zinc-800 rounded-full skeleton-pulse" />
        </div>

        <div className="space-y-2 my-2">
          <div className="h-3 w-full bg-zinc-800 rounded skeleton-pulse" />
          <div className="h-3 w-5/6 bg-zinc-800 rounded skeleton-pulse" />
          <div className="h-3 w-4/6 bg-zinc-800 rounded skeleton-pulse" />
        </div>

        <div className="mt-auto pt-3 border-t border-zinc-800/50 flex gap-2">
          <div className="h-9 flex-1 bg-zinc-800 rounded-xl skeleton-pulse" />
          <div className="h-9 w-10 bg-zinc-800 rounded-xl skeleton-pulse" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
